import type { EngineInterface } from 'claude-code'

import { parseRunState, parseUsage, type RunState, type Usage } from './model'

type Engine = EngineInterface
type Json = Record<string, unknown>
export type Finished = { prUrl: string | null; totalCostUsd: number | null }

const RUN_FILE = '.claude/.sdlc-run-active.json'
const TAIL_BYTES = 65536
const WORKTREE_PREFIX = 'worktree '

const parseObject = (text: string): Json | null => {
  try {
    const value: unknown = JSON.parse(text)
    return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : null
  } catch {
    return null
  }
}

export const runFile = (root: string): string => `${root}/${RUN_FILE}`

export const usageArgv = (pluginRoot: string, root: string, slug: string): string[] => [
  'bash',
  `${pluginRoot}/scripts/usage-report.sh`,
  slug,
  '--project-root',
  root,
]

export const tailArgv = (sessionTranscript: string, sessionId: string, agentId: string, bytes = TAIL_BYTES): string[] => {
  const dir = sessionTranscript.slice(0, sessionTranscript.lastIndexOf('/'))
  return ['tail', '-c', String(bytes), `${dir}/${sessionId}/subagents/agent-${agentId}.jsonl`]
}

// shortcut: root is compared as a string, so a symlinked or sub-directory cwd is not recognised as the main worktree; upgrade by resolving both with `git rev-parse --show-toplevel`.
export const worktreeRoots = (porcelain: string, root: string): string[] =>
  porcelain
    .split('\n')
    .filter((line) => line.startsWith(WORKTREE_PREFIX))
    .map((line) => line.slice(WORKTREE_PREFIX.length))
    .filter((path) => path !== root)

export const preflightMissing = (text: string): boolean => {
  const deps = parseObject(text)?.dependencies
  return Array.isArray(deps) && deps.some((d) => typeof d === 'object' && d !== null && (d as Json).status === 'missing')
}

export const flagHidden = (text: string): boolean => text.trim() === 'off'

export const flagFile = (configDir: string | undefined, home: string | undefined): string =>
  `${configDir ?? `${home}/.claude`}/.sdlc-band`

export const preflightFiles = (pluginData: string | undefined, home: string | undefined): string[] => [
  ...(pluginData ? [`${pluginData}/deps-preflight.json`] : []),
  `${home}/.claude/.sdlc-deps-preflight.json`,
]

export const telemetryFile = (root: string, slug: string): string => `${root}/docs/plans/${slug}/_telemetry.json`

export function parseTelemetry(text: string): Finished | null {
  const telemetry = parseObject(text)
  if (telemetry === null) return null
  const { pr_url: prUrl, total_cost_usd: cost } = telemetry
  return {
    prUrl: typeof prUrl === 'string' ? prUrl : null,
    totalCostUsd: typeof cost === 'number' && Number.isFinite(cost) ? cost : null,
  }
}

function readOrNull(path: string, $: Engine): Promise<string | null> {
  return $.fs.read(path).catch(() => null)
}

async function home($: Engine): Promise<string | undefined> {
  return (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
}

export async function pluginRoot($: Engine): Promise<string> {
  return (await $.env.get('CLAUDE_PLUGIN_ROOT')) ?? $.plugin.root
}

export async function readRun($: Engine, root: string): Promise<RunState | null> {
  const text = await readOrNull(runFile(root), $)
  return text === null ? null : parseRunState(text, await $.clock.now())
}

export async function readUsage($: Engine, pluginDir: string, root: string, slug: string): Promise<Usage | null> {
  const report = await $.process.run(usageArgv(pluginDir, root, slug)).catch(() => null)
  return report === null || report.exitCode !== 0 ? null : parseUsage(report.stdout)
}

export async function readFinished($: Engine, root: string, slug: string): Promise<Finished | null> {
  const text = await readOrNull(telemetryFile(root, slug), $)
  return text === null ? null : parseTelemetry(text)
}

export async function missingDeps($: Engine): Promise<boolean> {
  const files = preflightFiles(await $.env.get('CLAUDE_PLUGIN_DATA'), await home($))
  for (const file of files) {
    const text = await readOrNull(file, $)
    if (text !== null) return preflightMissing(text)
  }
  return false
}

export async function bandHidden($: Engine): Promise<boolean> {
  const text = await readOrNull(flagFile(await $.env.get('CLAUDE_CONFIG_DIR'), await home($)), $)
  return text !== null && flagHidden(text)
}

export async function batchRoots($: Engine, root: string): Promise<string[]> {
  const listing = await $.process.run(['git', '-C', root, 'worktree', 'list', '--porcelain']).catch(() => null)
  if (listing === null || listing.exitCode !== 0) return []
  const paths = worktreeRoots(listing.stdout, root)
  const runs = await Promise.all(paths.map((path) => readRun($, path)))
  return paths.filter((_, i) => runs[i] !== null && !runs[i]?.stale)
}

export async function transcriptTail($: Engine, sessionTranscript: string, sessionId: string, agentId: string, bytes = TAIL_BYTES): Promise<string> {
  const tail = await $.process.run(tailArgv(sessionTranscript, sessionId, agentId, bytes)).catch(() => null)
  return tail === null || tail.exitCode !== 0 ? '' : tail.stdout
}
