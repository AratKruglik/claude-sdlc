import type { EngineInterface } from 'claude-code'

import { finishedRows, parseRunState, parseUsage, type PhaseRow, type RunState, type Usage } from './model'

type Engine = EngineInterface
type Json = Record<string, unknown>
export type Finished = { prUrl: string | null; totalCostUsd: number | null; abortedAt: string | null; rows: PhaseRow[] }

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
  `${configDir || `${home}/.claude`}/.sdlc-band`

export const preflightFiles = (pluginData: string | undefined, home: string | undefined): string[] => [
  ...(pluginData ? [`${pluginData}/deps-preflight.json`] : []),
  `${home}/.claude/.sdlc-deps-preflight.json`,
]

export const telemetryFile = (root: string, slug: string): string => `${root}/docs/plans/${slug}/_telemetry.json`

export function parseTelemetry(text: string): Finished | null {
  const telemetry = parseObject(text)
  if (telemetry === null) return null
  const { pr_url: prUrl, total_cost_usd: cost, aborted_at_phase: abortedAt } = telemetry
  return {
    prUrl: typeof prUrl === 'string' ? prUrl : null,
    totalCostUsd: typeof cost === 'number' && Number.isFinite(cost) ? cost : null,
    abortedAt: typeof abortedAt === 'string' ? abortedAt : null,
    rows: finishedRows(telemetry.phases),
  }
}

export const plansDir = (root: string, slug: string): string => `${root}/docs/plans/${slug}`

// The phase's own file (`02-development-backend.md`) wins; else the first one of that phase and aspect, e.g. its plan.
export function deliverable(names: string[], key: string): string | null {
  const [phase = key, aspect] = key.split('/')
  const name = phase.replaceAll('_', '-')
  const suffix = aspect === undefined ? '' : `-${aspect}`
  const own = new RegExp(`^0\\d-${name}${suffix}\\.md$`)
  const any = new RegExp(`^0\\d-${name}(-[a-z]+)*${suffix}\\.md$`)
  const sorted = [...names].sort()
  return sorted.find((n) => own.test(n)) ?? sorted.find((n) => any.test(n)) ?? null
}

export const batchDir = (root: string): string => `${root}/docs/plans/_batch`

export type BatchSummary = { id: string; completedAt: string; tasks: number; totalCostUsd: number | null }

export function parseBatchSummary(text: string): BatchSummary | null {
  const s = parseObject(text)
  if (s === null || typeof s.batch_run_id !== 'string') return null
  const cost = s.total_cost_usd
  return {
    id: s.batch_run_id,
    completedAt: typeof s.completed_at === 'string' ? s.completed_at : '',
    tasks: Array.isArray(s.tasks) ? s.tasks.length : 0,
    totalCostUsd: typeof cost === 'number' && Number.isFinite(cost) ? cost : null,
  }
}

function readOrNull(path: string, $: Engine): Promise<string | null> {
  return $.fs.read(path).catch(() => null)
}

async function home($: Engine): Promise<string | undefined> {
  return (await $.env.get('HOME').catch(() => undefined)) || (await $.env.get('USERPROFILE').catch(() => undefined))
}

export async function pluginRoot($: Engine): Promise<string> {
  return (await $.env.get('CLAUDE_PLUGIN_ROOT').catch(() => undefined)) || $.plugin.root
}

// 'absent' means no run; null means the file is there but unreadable, e.g. read mid-write.
export async function readRun($: Engine, root: string): Promise<RunState | null | 'absent'> {
  const text = await readOrNull(runFile(root), $)
  return text === null ? 'absent' : parseRunState(text, await $.clock.now().catch(() => Date.now()))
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
  const files = preflightFiles(await $.env.get('CLAUDE_PLUGIN_DATA').catch(() => undefined), await home($))
  for (const file of files) {
    const text = await readOrNull(file, $)
    if (text !== null) return preflightMissing(text)
  }
  return false
}

export async function bandHidden($: Engine): Promise<boolean> {
  const text = await readOrNull(flagFile(await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined), await home($)), $)
  return text !== null && flagHidden(text)
}

export async function batchRoots($: Engine, root: string): Promise<string[]> {
  const listing = await $.process.run(['git', '-C', root, 'worktree', 'list', '--porcelain']).catch(() => null)
  if (listing === null || listing.exitCode !== 0) return []
  const paths = worktreeRoots(listing.stdout, root)
  const runs = await Promise.all(paths.map((path) => readRun($, path)))
  return paths.filter((_, i) => {
    const run = runs[i]
    return typeof run === 'object' && run !== null && !run.stale
  })
}

export async function latestBatch($: Engine, root: string): Promise<BatchSummary | null> {
  const dir = batchDir(root)
  const entries = await $.fs.list(dir).catch(() => [])
  const texts = await Promise.all(entries.filter((e) => e.kind === 'dir').map((e) => readOrNull(`${dir}/${e.name}/summary.json`, $)))
  const summaries = texts.flatMap((t) => {
    const s = t === null ? null : parseBatchSummary(t)
    return s === null ? [] : [s]
  })
  return summaries.reduce<BatchSummary | null>((best, s) => (best === null || s.completedAt > best.completedAt ? s : best), null)
}

export async function transcriptTail($: Engine, sessionTranscript: string, sessionId: string, agentId: string, bytes = TAIL_BYTES): Promise<string> {
  const tail = await $.process.run(tailArgv(sessionTranscript, sessionId, agentId, bytes)).catch(() => null)
  return tail === null || tail.exitCode !== 0 ? '' : tail.stdout
}

export async function readDeliverable($: Engine, root: string, slug: string, key: string): Promise<string | null> {
  const entries = await $.fs.list(plansDir(root, slug)).catch(() => [])
  const name = deliverable(entries.map((e) => e.name), key)
  return name === null ? null : `${plansDir(root, slug)}/${name}`
}
