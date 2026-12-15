export type PhaseStatus = 'pending' | 'running' | 'waiting' | 'completed' | 'failed' | 'skipped'

export type RunState = {
  slug: string
  branch: string
  startedAt: string
  updatedAt: string
  phases: string[]
  status: Record<string, string>
  capUsd: number | null
  awaiting: 'cost_cap' | null
  stale: boolean
}

export type Dispatch = {
  agentId: string | null
  agentType: string
  phase: string | null
  aspect: string | null
  status: string
  costUsd: number | null
  startedAt: string | null
  completedAt: string | null
}

export type Usage = { dispatches: Dispatch[]; totalCostUsd: number | null }

export type PhaseRow = {
  key: string
  label: string
  status: PhaseStatus
  costUsd: number | null
  agentId: string | null
  agentType: string | null
  startedAt: string | null
  completedAt: string | null
}

export const MARKER: Record<PhaseStatus, string> = {
  pending: '·',
  running: '▶',
  waiting: '⏸',
  completed: '✓',
  failed: '✗',
  skipped: '–',
}

const STALE_AFTER_MS = 6 * 60 * 60 * 1000
const WARN_RATIO = 0.8

const LABEL: Record<string, string> = {
  business_analysis: 'BA',
  development: 'Dev',
  database: 'DB',
  qa: 'QA',
  security: 'Sec',
  documentation: 'Docs',
}

type Json = Record<string, unknown>

const object = (v: unknown): Json | null => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Json) : null)
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

const parseJson = (text: string): Json | null => {
  try {
    return object(JSON.parse(text))
  } catch {
    return null
  }
}

const phaseKey = (phase: string | null, aspect: string | null): string | null =>
  phase === null ? null : aspect === null ? phase : `${phase}/${aspect}`

const expandPhases = (groups: unknown, status: Record<string, string>): string[] => {
  const names = Array.isArray(groups) ? groups.flat().filter((p): p is string => typeof p === 'string') : []
  const keys = Object.keys(status)
  return names.flatMap((name) => {
    const aspects = keys.filter((k) => k.startsWith(`${name}/`))
    return aspects.length > 0 ? aspects : [name]
  })
}

export function parseRunState(text: string, nowMs: number): RunState | null {
  const raw = parseJson(text)
  if (!raw || raw.schema_version !== 2) return null

  const status: Record<string, string> = {}
  for (const [k, v] of Object.entries(object(raw.phase_status) ?? {})) if (typeof v === 'string') status[k] = v

  const startedAt = str(raw.started_at) ?? ''
  const updatedAt = str(raw.updated_at) ?? startedAt
  return {
    slug: str(raw.task_slug) ?? '',
    branch: str(object(raw.git_flow)?.branch_name) ?? '',
    startedAt,
    updatedAt,
    phases: expandPhases(raw.resolved_phases, status),
    status,
    capUsd: num(raw.max_total_cost_usd),
    awaiting: raw.awaiting === 'cost_cap' ? 'cost_cap' : null,
    stale: nowMs - Date.parse(updatedAt) > STALE_AFTER_MS,
  }
}

const toDispatch = (d: Json, agentType: string | null): Dispatch => ({
  agentId: str(d.agent_id),
  agentType: agentType ?? '',
  phase: str(d.phase),
  aspect: str(d.aspect),
  status: str(d.status) ?? '',
  costUsd: num(d.cost_usd),
  startedAt: str(d.started_at),
  completedAt: str(d.completed_at),
})

export function parseUsage(text: string): Usage | null {
  const raw = parseJson(text)
  if (!raw || !Array.isArray(raw.dispatches)) return null

  const dispatches = raw.dispatches.flatMap((item): Dispatch[] => {
    const d = object(item)
    return !d || d.nested === true ? [] : [toDispatch(d, str(d.agent_type))]
  })
  return { dispatches, totalCostUsd: num(raw.total_cost_usd) }
}

const label = (key: string): string => {
  const [phase = key, aspect] = key.split('/')
  const name = LABEL[phase] ?? phase
  return aspect === undefined ? name : `${name}/${aspect}`
}

const rowStatus = (raw: string | undefined, dispatches: Dispatch[]): PhaseStatus => {
  if (raw === 'completed' || raw === 'failed' || raw === 'skipped') return raw
  if (dispatches.some((d) => d.status === 'running')) return 'running'
  if (raw === 'planned') return 'waiting'
  return raw === 'running' ? 'running' : 'pending'
}

const earliest = (values: (string | null)[]): string | null => values.reduce<string | null>((a, v) => (v !== null && (a === null || v < a) ? v : a), null)
const latest = (values: (string | null)[]): string | null => values.reduce<string | null>((a, v) => (v !== null && (a === null || v > a) ? v : a), null)

export function phaseRows(run: Pick<RunState, 'phases' | 'status'>, usage: Usage | null): PhaseRow[] {
  return run.phases.map((key) => {
    const own = (usage?.dispatches ?? []).filter((d) => phaseKey(d.phase, d.aspect) === key)
    const agent = own.find((d) => d.status === 'running') ?? own.filter((d) => d.agentId !== null).pop()
    const measured = own.filter((d) => d.costUsd !== null)
    return {
      key,
      label: label(key),
      status: rowStatus(run.status[key], own),
      costUsd: measured.length > 0 ? measured.reduce((sum, d) => sum + (d.costUsd ?? 0), 0) : null,
      agentId: agent?.agentId ?? null,
      agentType: agent?.agentType ?? null,
      startedAt: earliest(own.map((d) => d.startedAt)),
      completedAt: latest(own.map((d) => d.completedAt)),
    }
  })
}

// `_telemetry.json` phases[] entries are usage dispatches with `agent` for `agent_type` and the run's phase_status as `status`.
export function finishedRows(entries: unknown): PhaseRow[] {
  const dispatches = (Array.isArray(entries) ? entries : []).flatMap((item): Dispatch[] => {
    const d = object(item)
    return d ? [toDispatch(d, str(d.agent))] : []
  })
  const status: Record<string, string> = {}
  for (const d of dispatches) {
    const key = phaseKey(d.phase, d.aspect)
    if (key !== null) status[key] = d.status
  }
  return phaseRows({ phases: Object.keys(status), status }, { dispatches, totalCostUsd: null })
}

export function costLevel(totalUsd: number | null, capUsd: number | null): 'ok' | 'warn' | 'over' {
  if (totalUsd === null || capUsd === null || capUsd <= 0) return 'ok'
  if (totalUsd > capUsd) return 'over'
  return totalUsd >= capUsd * WARN_RATIO ? 'warn' : 'ok'
}

export function waitingReason(run: RunState): string | null {
  if (run.awaiting === 'cost_cap') return 'cost cap reached — reply in chat'
  if (Object.values(run.status).includes('planned')) return 'plan ready — reply in chat'
  return null
}
