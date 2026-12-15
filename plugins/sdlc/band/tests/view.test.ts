import { describe, expect, test } from 'claude-code/testing'

import type { PhaseRow } from '../model'
import { batchHeader, costText, duration, finishedText, isActive, moreText, resumeText, type Task } from '../view'

const row = (key: string, status: PhaseRow['status']): PhaseRow => ({ key, label: key, status, costUsd: null, agentId: null, agentType: null, startedAt: null, completedAt: null })

const task = (over: Partial<Task> = {}): Task => ({
  root: '/r',
  slug: 's',
  branch: 'b',
  rows: [row('BA', 'completed'), row('QA', 'skipped')],
  totalUsd: null,
  capUsd: null,
  waiting: null,
  stale: false,
  ...over,
})

describe('view texts', () => {
  test('resume with every phase settled names no stop, unknown cost is —', () => {
    expect(resumeText(task())).toBe('↻ Resume "s" — 2/2, —')
  })

  test('cost without a cap shows the total only', () => {
    expect(costText(task({ totalUsd: 1.5 }))).toBe('$1.50')
  })

  test('an aborted run says where it stopped, never done', () => {
    expect(finishedText('s', 1, null, 'QA')).toBe('SDLC · s ✗ aborted at QA · $1.00')
  })

  test('done row without a PR, or with a URL that is not a pull request', () => {
    expect(finishedText('s', 1, null, null)).toBe('SDLC · s ✓ done · $1.00')
    expect(finishedText('s', null, 'https://example.com/x', null)).toBe('SDLC · s ✓ done · —')
  })

  test('batch header sums known costs; none known is —', () => {
    expect(batchHeader([task(), task()])).toBe('SDLC batch · 2 tasks · —')
    expect(batchHeader([task({ totalUsd: 1 }), task()])).toBe('SDLC batch · 2 tasks · $1.00')
    expect(moreText([task(), task(), task(), task()])).toBeNull()
  })

  test('active means a running or waiting phase on a fresh run', () => {
    expect(isActive(task({ rows: [row('Dev', 'running')] }))).toBe(true)
    expect(isActive(task({ rows: [row('Dev', 'waiting')], stale: true }))).toBe(false)
    expect(isActive(task())).toBe(false)
    expect(isActive(task({ waiting: 'cost cap reached — reply in chat' }))).toBe(true)
    expect(isActive(task({ waiting: 'cost cap reached — reply in chat', stale: true }))).toBe(false)
  })
})

describe('duration', () => {
  test('seconds, then minutes and seconds, then hours and minutes', () => {
    expect(duration(45_000)).toBe('45s')
    expect(duration(192_000)).toBe('3m 12s')
    expect(duration(15 * 60_000)).toBe('15m 00s')
    expect(duration(62 * 60_000)).toBe('1h 02m')
    expect(duration(-5)).toBe('0s')
  })
})
