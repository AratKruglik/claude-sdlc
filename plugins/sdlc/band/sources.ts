import type { EngineInterface } from 'claude-code'

import { finishedRows, type PhaseRow } from './model'

type Engine = EngineInterface
type Json = Record<string, unknown>
export type Finished = { prUrl: string | null; totalCostUsd: number | null; abortedAt: string | null; rows: PhaseRow[] }

const RUN_FILE = '.claude/.sdlc-run-active.json'
// shortcut: a single JSONL line longer than 64 KiB yields no step from the tail; read more, or seek back to a line start, if long tool results hide steps.
export const TAIL_BYTES = 65536
const WORKTREE_PREFIX = 'worktree '
const SAFE_ID = /^[A-Za-z0-9_-]+$/

const parseObject = (text: string): Json | null => {
  try {
    const value: unknown = JSON.parse(text)
    return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : null
  } catch {
    return null
  }
}

export const runFile = (root: string): string => `${root}/${RUN_FILE}`

// Ids and slugs come from files in the project, which a cloned repo can fill with anything: none reaches a path or argv unchecked.
export const safeId = (id: string): boolean => SAFE_ID.test(id)

export const usageArgv = (pluginRoot: string, root: string, slug: string): string[] =>
  safeId(slug) ? ['bash', `${pluginRoot}/scripts/usage-report.sh`, slug, '--project-root', root] : []

// shortcut: the subagent transcript path is derived from the session transcript's; take the hook's agent_transcript_path instead if that layout ever differs.
export const tailArgv = (sessionTranscript: string, sessionId: string, agentId: string, bytes = TAIL_BYTES): string[] => {
  if (!safeId(sessionId) || !safeId(agentId)) return []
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

export type BandMode = 'on' | 'min' | 'off'

export const flagMode = (text: string | null): BandMode => {
  const v = text?.trim()
  return v === 'off' || v === 'min' ? v : 'on'
}

export const flagFile = (configDir: string | undefined, home: string | undefined): string =>
  `${configDir || `${home}/.claude`}/.sdlc-band`

export const panelFile = (configDir: string | undefined, home: string | undefined): string => `${flagFile(configDir, home)}-panel`

export const panelOn = (text: string | null): boolean => text?.trim() !== 'off'

export const preflightFiles = (pluginData: string | undefined, home: string | undefined): string[] => [
  ...(pluginData ? [`${pluginData}/deps-preflight.json`] : []),
  `${home}/.claude/.sdlc-deps-preflight.json`,
]

export const telemetryFile = (root: string, slug: string): string | null => (safeId(slug) ? `${root}/docs/plans/${slug}/_telemetry.json` : null)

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

export const plansDir = (root: string, slug: string): string | null => (safeId(slug) ? `${root}/docs/plans/${slug}` : null)

// The phase's own file (`02-development-backend.md`) wins; else the first one of that phase and aspect, e.g. its plan.
// shortcut: database, documentation and aspect-keyed QA (`qa/backend` against `03-qa.md`) find no deliverable; map their file names here once the pane must link them.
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
