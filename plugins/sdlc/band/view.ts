import { MARKER, costLevel, phaseRows, waitingReason, type PhaseRow, type RunState, type Usage } from './model'
import type { BatchSummary } from './sources'
import type { Snapshot } from './transitions'

export const MAX_BATCH_ROWS = 4

export type Task = {
  root: string
  slug: string
  branch: string
  rows: PhaseRow[]
  totalUsd: number | null
  capUsd: number | null
  waiting: string | null
  stale: boolean
}

export type View =
  | { kind: 'idle'; missing: boolean; resume: Task | null }
  | { kind: 'running'; task: Task }
  | { kind: 'batch'; tasks: Task[] }
  | { kind: 'batchDone'; summary: BatchSummary }
  | { kind: 'finished'; slug: string; costUsd: number | null; prUrl: string | null; abortedAt: string | null }

export const IDLE: View = { kind: 'idle', missing: false, resume: null }

export const toTask = (root: string, run: RunState, usage: Usage | null): Task => ({
  root,
  slug: run.slug,
  branch: run.branch,
  rows: phaseRows(run, usage),
  totalUsd: usage?.totalCostUsd ?? null,
  capUsd: run.capUsd,
  waiting: waitingReason(run),
  stale: run.stale,
})

export const isActive = (t: Task): boolean => !t.stale && t.rows.some((r) => r.status === 'running' || r.status === 'waiting')

export const usd = (v: number | null): string => (v === null ? '—' : `$${v.toFixed(2)}`)

export const costText = (t: Task): string => (t.capUsd === null ? usd(t.totalUsd) : `${usd(t.totalUsd)} / ${usd(t.capUsd)}`)

export const costColor = (t: Task): 'warning' | 'error' | undefined => {
  const level = costLevel(t.totalUsd, t.capUsd)
  return level === 'over' ? 'error' : level === 'warn' ? 'warning' : undefined
}

export const markerText = (r: PhaseRow): string => `${MARKER[r.status]}${r.label}`

const settled = (r: PhaseRow): boolean => r.status === 'completed' || r.status === 'skipped'

export function resumeText(t: Task): string {
  const at = t.rows.find((r) => !settled(r))
  const where = at ? `, stopped at ${at.label}` : ''
  return `↻ Resume "${t.slug}" — ${t.rows.filter(settled).length}/${t.rows.length}${where}, ${usd(t.totalUsd)}${t.stale ? ' · stale' : ''}`
}

export function finishedText(slug: string, costUsd: number | null, prUrl: string | null, abortedAt: string | null): string {
  if (abortedAt !== null) return `SDLC · ${slug} ✗ aborted at ${abortedAt} · ${usd(costUsd)}`
  const pr = prUrl === null ? undefined : /\/pull\/(\d+)/.exec(prUrl)?.[1]
  return `SDLC · ${slug} ✓ done · ${usd(costUsd)}${pr ? ` · PR #${pr}` : ''}`
}

export function batchHeader(tasks: Task[]): string {
  const costs = tasks.flatMap((t) => (t.totalUsd === null ? [] : [t.totalUsd]))
  const total = costs.length === 0 ? null : costs.reduce((a, b) => a + b, 0)
  return `SDLC batch · ${tasks.length} tasks · ${usd(total)}`
}

export const batchDoneText = (s: BatchSummary): string => `SDLC batch ✓ done · ${s.tasks} tasks · ${usd(s.totalCostUsd)}`

export const moreText = (tasks: Task[]): string | null =>
  tasks.length > MAX_BATCH_ROWS ? `+${tasks.length - MAX_BATCH_ROWS} more` : null

const snapshot = (t: Task): Snapshot => ({ slug: t.slug, rows: t.rows, waiting: t.waiting, finished: false, prUrl: null })

export function snapshots(view: View): Snapshot[] {
  switch (view.kind) {
    case 'running':
      return [snapshot(view.task)]
    case 'idle':
      return view.resume ? [snapshot(view.resume)] : []
    case 'batch':
      return view.tasks.map(snapshot)
    case 'finished':
      return [{ slug: view.slug, rows: [], waiting: null, finished: view.abortedAt === null, prUrl: view.prUrl }]
    case 'batchDone':
      return []
  }
}
