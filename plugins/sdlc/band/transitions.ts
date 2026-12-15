import type { PhaseRow } from './model'

export type Snapshot = {
  slug: string
  rows: PhaseRow[]
  waiting: string | null
  finished: boolean
  prUrl: string | null
}

export function toasts(prev: Snapshot | null, next: Snapshot | null): string[] {
  if (!prev || !next || prev.slug !== next.slug) return []

  const before = new Map(prev.rows.map((r) => [r.key, r.status]))
  const out = next.rows.flatMap((r) => {
    if (before.get(r.key) === r.status) return []
    if (r.status === 'completed') return [`${next.slug}: ${r.label} done`]
    if (r.status === 'failed') return [`${next.slug}: ${r.label} failed`]
    return []
  })

  if (next.waiting !== null && next.waiting !== prev.waiting) out.push(`${next.slug}: ${next.waiting}`)
  if (next.finished && !prev.finished) out.push(`${next.slug}: finished${next.prUrl ? ` · PR ${next.prUrl}` : ''}`)
  return out
}
