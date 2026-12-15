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
  | { kind: 'finished'; root: string; slug: string; costUsd: number | null; prUrl: string | null; abortedAt: string | null; rows: PhaseRow[] }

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

export const isActive = (t: Task): boolean => !t.stale && (t.waiting !== null || t.rows.some((r) => r.status === 'running' || r.status === 'waiting'))

export const usd = (v: number | null): string => (v === null ? '—' : `$${v.toFixed(2)}`)

export const costText = (t: Task): string => (t.capUsd === null ? usd(t.totalUsd) : `${usd(t.totalUsd)} / ${usd(t.capUsd)}`)

export const costColor = (t: Task): 'warning' | 'error' | undefined => {
  const level = costLevel(t.totalUsd, t.capUsd)
  return level === 'over' ? 'error' : level === 'warn' ? 'warning' : undefined
}

export function duration(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  const pad = (n: number) => String(n).padStart(2, '0')
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m ${pad(s % 60)}s`
  return `${Math.floor(s / 3600)}h ${pad(Math.floor(s / 60) % 60)}m`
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

export function viewTasks(view: View): Task[] {
  switch (view.kind) {
    case 'running':
      return [view.task]
    case 'idle':
      return view.resume ? [view.resume] : []
    case 'batch':
      return view.tasks
    case 'finished':
      return [{ root: view.root, slug: view.slug, branch: '', rows: view.rows, totalUsd: view.costUsd, capUsd: null, waiting: null, stale: false }]
    case 'batchDone':
      return []
  }
}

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

const STARTING_MAX = 60
// shortcut: the orchestrator writes its run file only after the branch gate and the brief interview, so until then the band can only echo the task; write the run file first in the orchestrator if a real phase is wanted there.
export const startingText = (task: string, working: boolean): string => {
  const shown = task.length > STARTING_MAX ? `${task.slice(0, STARTING_MAX - 1)}…` : task
  return `SDLC · starting "${shown}" · ${working ? '▶ preparing the run' : '⏸ reply in chat'}`
}

const current = (t: Task): PhaseRow | undefined =>
  t.rows.find((r) => r.status === 'running' || r.status === 'waiting') ?? t.rows.find((r) => !settled(r))

// The band's one line while the run panel carries the phases.
export function progressText(t: Task): string {
  const at = current(t)
  return `${t.rows.filter(settled).length}/${t.rows.length}${at === undefined ? '' : ` · ${markerText(at)}`}`
}

// One phase in the run panel: marker and name, then how long it ran and what it cost once known.
export function phaseLine(r: PhaseRow, now: number): string {
  const start = r.startedAt === null ? NaN : Date.parse(r.startedAt)
  const end = r.completedAt === null ? now : Date.parse(r.completedAt)
  const parts = [markerText(r)]
  if (!Number.isNaN(start) && !Number.isNaN(end)) parts.push(duration(end - start))
  if (r.costUsd !== null) parts.push(usd(r.costUsd))
  return parts.join(' · ')
}

// Collapsed, the band keeps one short line, and still says when the run needs you or has ended.
export function collapsedText(view: View, starting: boolean, working: boolean): string {
  if (view.kind === 'running') {
    const t = view.task
    if (t.waiting !== null || t.rows.some((r) => r.status === 'waiting')) return 'SDLC ⏸ reply in chat'
    return `SDLC ▶ ${t.rows.filter(settled).length}/${t.rows.length} ${costText(t)}`
  }
  if (view.kind === 'batch') {
    if (view.tasks.some((t) => t.waiting !== null)) return 'SDLC ⏸ reply in chat'
    return `SDLC ▶ batch ${view.tasks.length}`
  }
  if (view.kind === 'batchDone') return 'SDLC ✓ batch done'
  if (view.kind === 'finished') return view.abortedAt === null ? 'SDLC ✓ done' : 'SDLC ✗ stopped'
  if (starting) return working ? 'SDLC ▶ starting' : 'SDLC ⏸ reply in chat'
  return 'SDLC ▸'
}

export type Composer = 'start' | 'batch' | 'discover'

export const COMPOSER: Record<Composer, { label: string; placeholder: string; command: string }> = {
  start: { label: '▶ Start', placeholder: 'describe the task', command: 'sdlc:start' },
  batch: { label: '⚡ Batch', placeholder: 'one task per line', command: 'sdlc:batch' },
  discover: { label: '💡 Discover', placeholder: 'describe the service idea', command: 'sdlc:discover' },
}

const MAX_COMPOSER_ROWS = 6

// The field grows with its text, wrapped lines counted, up to MAX_COMPOSER_ROWS; beyond that it scrolls.
export function composerRows(text: string, columns: number): number {
  const width = Math.max(20, columns - 4)
  const rows = text.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / width)), 0)
  return Math.min(MAX_COMPOSER_ROWS, Math.max(1, rows))
}

// /sdlc:batch takes each task as one quoted argument; the field takes one task per line.
export const batchArgs = (text: string): string =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l !== '')
    .map((l) => `"${l.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`)
    .join(' ')
