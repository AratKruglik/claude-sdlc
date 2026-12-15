import { describe, expect, test } from 'claude-code/testing'

import type { PhaseRow } from '../model'
import { toasts, type Snapshot } from '../transitions'

const row = (key: string, label: string, status: PhaseRow['status']): PhaseRow => ({
  key,
  label,
  status,
  costUsd: null,
  agentId: null,
  agentType: null,
  startedAt: null,
  completedAt: null,
})

const snap = (over: Partial<Snapshot> = {}): Snapshot => ({
  slug: 'add-billing',
  rows: [row('business_analysis', 'BA', 'running'), row('qa', 'QA', 'pending')],
  waiting: null,
  finished: false,
  prUrl: null,
  ...over,
})

describe('toasts', () => {
  test('phase completed', () => {
    const next = snap({ rows: [row('business_analysis', 'BA', 'completed'), row('qa', 'QA', 'pending')] })
    expect(toasts(snap(), next)).toEqual(['add-billing: BA done'])
  })

  test('phase failed', () => {
    const prev = snap({ rows: [row('qa', 'QA', 'running')] })
    const next = snap({ rows: [row('qa', 'QA', 'failed')] })
    expect(toasts(prev, next)).toEqual(['add-billing: QA failed'])
  })

  test('waiting appears once', () => {
    const waiting = snap({ waiting: 'plan ready — reply in chat' })
    expect(toasts(snap(), waiting)).toEqual(['add-billing: plan ready — reply in chat'])
    expect(toasts(waiting, waiting)).toEqual([])
  })

  test('finished with and without PR', () => {
    const done = snap({ finished: true, prUrl: 'https://github.com/o/r/pull/57' })
    expect(toasts(snap(), done)).toEqual(['add-billing: finished · PR https://github.com/o/r/pull/57'])
    expect(toasts(snap(), snap({ finished: true }))).toEqual(['add-billing: finished'])
    expect(toasts(done, done)).toEqual([])
  })

  test('unchanged redraw is silent', () => {
    expect(toasts(snap(), snap())).toEqual([])
  })

  test('already completed phase does not toast again', () => {
    const done = snap({ rows: [row('business_analysis', 'BA', 'completed')] })
    expect(toasts(done, done)).toEqual([])
  })

  test('prev null is silent even when already waiting', () => {
    expect(toasts(null, snap({ waiting: 'plan ready — reply in chat', finished: true }))).toEqual([])
  })

  test('next null is silent', () => {
    expect(toasts(snap(), null)).toEqual([])
  })

  test('different slug is a new run', () => {
    const other = snap({ slug: 'add-search', rows: [row('business_analysis', 'BA', 'completed')], waiting: 'x' })
    expect(toasts(snap(), other)).toEqual([])
  })
})
