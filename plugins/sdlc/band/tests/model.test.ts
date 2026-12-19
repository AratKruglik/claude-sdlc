import { describe, expect, test } from 'claude-code/testing'

import { MARKER, costLevel, finishedRows, parseRunState, parseUsage, phaseRows, waitingReason } from '../model'

const NOW = Date.parse('2026-12-15T12:00:00Z')

const state = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    schema_version: 2,
    task_slug: 'add-billing',
    started_at: '2026-12-15T10:00:00Z',
    updated_at: '2026-12-15T11:30:00Z',
    git_flow: { branch_name: 'feature/add-billing' },
    max_total_cost_usd: 5,
    resolved_phases: [['business_analysis'], ['development'], ['qa']],
    phase_status: {
      business_analysis: 'completed',
      'development/backend': 'planned',
      'development/frontend': 'pending',
      qa: 'pending',
    },
    ...over,
  })

const dispatch = (over: Record<string, unknown>) => ({
  agent_type: 'sdlc:developer',
  agent_id: 'a1',
  phase: 'development',
  aspect: 'backend',
  status: 'completed',
  nested: false,
  cost_usd: 1,
  started_at: '2026-12-15T10:05:00Z',
  ...over,
})

const usage = (dispatches: unknown[], total: number | null = null) =>
  JSON.stringify({ dispatches, total_cost_usd: total })

const run = (over: Record<string, unknown> = {}) => {
  const parsed = parseRunState(state(over), NOW)
  if (!parsed) throw new Error('fixture state did not parse')
  return parsed
}

describe('parseRunState', () => {
  test('parseRunState returns null on truncated JSON', () => {
    expect(parseRunState('{"schema_version":2,"task', NOW)).toBe(null)
  })

  test('parseRunState returns null when schema_version is not 2', () => {
    expect(parseRunState(state({ schema_version: 1 }), NOW)).toBe(null)
    expect(parseRunState('[]', NOW)).toBe(null)
  })

  test('maps the schema-v2 fields', () => {
    const r = run()
    expect(r.slug).toBe('add-billing')
    expect(r.branch).toBe('feature/add-billing')
    expect(r.capUsd).toBe(5)
    expect(r.awaiting).toBe(null)
    expect(r.phases).toEqual(['business_analysis', 'development/backend', 'development/frontend', 'qa'])
  })

  test('stale is true when updated_at is 6h01m before now', () => {
    expect(run({ updated_at: new Date(NOW - (6 * 60 + 1) * 60_000).toISOString() }).stale).toBe(true)
  })

  test('stale is false when updated_at is 5h59m before now', () => {
    expect(run({ updated_at: new Date(NOW - (5 * 60 + 59) * 60_000).toISOString() }).stale).toBe(false)
  })
})

describe('phaseRows', () => {
  test('a cost-cap wait marks the first pending phase waiting, and only that one', () => {
    const r = run({ awaiting: 'cost_cap', phase_status: { business_analysis: 'completed', 'development/backend': 'completed', 'development/frontend': 'pending', qa: 'pending' } })
    expect(phaseRows(r, null).map((x) => x.status)).toEqual(['completed', 'completed', 'waiting', 'pending'])
    expect(phaseRows({ ...r, awaiting: null }, null).map((x) => x.status)).toEqual(['completed', 'completed', 'pending', 'pending'])
  })

  test('phaseRows marks planned as waiting, a running dispatch as running, completed/failed/skipped as-is', () => {
    const r = run({
      phase_status: {
        business_analysis: 'completed',
        'development/backend': 'planned',
        'development/frontend': 'pending',
        qa: 'failed',
        security: 'skipped',
      },
      resolved_phases: [['business_analysis'], ['development'], ['qa'], ['security']],
    })
    const u = parseUsage(usage([dispatch({ aspect: 'frontend', status: 'running', cost_usd: null })]))
    const rows = phaseRows(r, u)
    expect(rows.map((x) => x.key)).toEqual([
      'business_analysis',
      'development/backend',
      'development/frontend',
      'qa',
      'security',
    ])
    expect(rows.map((x) => x.status)).toEqual(['completed', 'waiting', 'running', 'failed', 'skipped'])
  })

  test('3.0 passes get their own rows after their anchor phase and never hide the QA or Sec row', () => {
    const r = run({
      resolved_phases: [['business_analysis'], ['development'], ['qa'], ['security'], ['documentation']],
      phase_status: {
        business_analysis: 'completed',
        'development/backend': 'completed',
        qa: 'completed',
        security: 'completed',
        'qa/acceptance': 'completed',
        'qa/verify': 'completed',
        'security/fix': 'completed',
        documentation: 'pending',
      },
    })
    expect(phaseRows(r, null).map((x) => x.label)).toEqual(['BA', 'Dev/backend', 'QA/acceptance', 'QA', 'Sec', 'Sec/fix', 'QA/verify', 'Docs'])
  })

  test('a running acceptance pass shows as its own row before its status key exists', () => {
    const r = run({ phase_status: { business_analysis: 'completed', 'development/backend': 'approved', qa: 'pending' }, resolved_phases: [['business_analysis'], ['development'], ['qa']] })
    const u = parseUsage(usage([dispatch({ agent_type: 'sdlc:qa-engineer', phase: 'qa', aspect: null, pass: 'acceptance', status: 'running', cost_usd: null })]))
    const rows = phaseRows(r, u)
    expect(rows.map((x) => [x.key, x.status])).toEqual([
      ['business_analysis', 'completed'],
      ['development/backend', 'pending'],
      ['qa/acceptance', 'running'],
      ['qa', 'pending'],
    ])
  })

  test('phaseRows labels phases', () => {
    const rows = phaseRows(run(), null)
    expect(rows.map((x) => x.label)).toEqual(['BA', 'Dev/backend', 'Dev/frontend', 'QA'])
  })

  test('phaseRows labels database, security, documentation and unknown phases', () => {
    const r = run({
      resolved_phases: [['database'], ['security'], ['documentation'], ['custom_phase']],
      phase_status: { database: 'pending', security: 'pending', documentation: 'pending', custom_phase: 'pending' },
    })
    expect(phaseRows(r, null).map((x) => x.label)).toEqual(['DB', 'Sec', 'Docs', 'custom_phase'])
  })

  test('phaseRows sums costUsd per phase+aspect over non-nested dispatches', () => {
    const u = parseUsage(
      usage([
        dispatch({ agent_id: 'a1', cost_usd: 1.25 }),
        dispatch({ agent_id: 'a2', cost_usd: 0.75, status: 'completed' }),
        dispatch({ agent_id: 'n1', cost_usd: 9, nested: true }),
        dispatch({ agent_id: 'a3', phase: 'business_analysis', aspect: null, cost_usd: 0.5 }),
        dispatch({ agent_id: 'a4', aspect: 'frontend', cost_usd: null, status: 'unmeasured' }),
      ]),
    )
    const rows = phaseRows(run(), u)
    const cost = Object.fromEntries(rows.map((x) => [x.key, x.costUsd]))
    expect(cost).toEqual({
      business_analysis: 0.5,
      'development/backend': 2,
      'development/frontend': null,
      qa: null,
    })
  })

  test('phaseRows carries the agent of the running dispatch, else the latest', () => {
    const u = parseUsage(
      usage([
        dispatch({ agent_id: 'old', agent_type: 'sdlc:developer', status: 'completed' }),
        dispatch({ agent_id: 'live', agent_type: 'laravel-plugin:laravel-architect', status: 'running', cost_usd: null }),
      ]),
    )
    const row = phaseRows(run(), u)[1]
    expect(row?.agentId).toBe('live')
    expect(row?.agentType).toBe('laravel-plugin:laravel-architect')
    expect(phaseRows(run(), null)[0]?.agentId).toBe(null)
  })

  test('a not_started retry with no agent_id keeps the agent of the latest started dispatch', () => {
    const u = parseUsage(
      usage([
        dispatch({ agent_id: 'done', agent_type: 'sdlc:developer', status: 'completed' }),
        dispatch({ agent_id: null, agent_type: 'sdlc:qa-engineer', status: 'not_started', cost_usd: null }),
      ]),
    )
    const row = phaseRows(run(), u)[1]
    expect(row?.agentId).toBe('done')
    expect(row?.agentType).toBe('sdlc:developer')
  })

  test('phaseRows spans the phase from its first start to its last completion', () => {
    const u = parseUsage(
      usage([
        dispatch({ started_at: '2026-12-15T10:05:00Z', completed_at: '2026-12-15T10:20:00Z' }),
        dispatch({ agent_id: 'a2', started_at: '2026-12-15T10:30:00Z', completed_at: '2026-12-15T10:42:00Z' }),
      ]),
    )
    const row = phaseRows(run(), u)[1]
    expect(row?.startedAt).toBe('2026-12-15T10:05:00Z')
    expect(row?.completedAt).toBe('2026-12-15T10:42:00Z')
    expect(phaseRows(run(), null)[1]?.startedAt).toBe(null)
  })
})

describe('parseUsage', () => {
  test('returns null on invalid JSON', () => {
    expect(parseUsage('')).toBe(null)
    expect(parseUsage('{"dispatches":[')).toBe(null)
  })

  test('maps snake_case, skips nested dispatches, keeps total', () => {
    const u = parseUsage(usage([dispatch({}), dispatch({ nested: true })], 3.5))
    expect(u?.totalCostUsd).toBe(3.5)
    expect(u?.dispatches).toEqual([
      {
        agentId: 'a1',
        agentType: 'sdlc:developer',
        phase: 'development',
        aspect: 'backend',
        pass: null,
        status: 'completed',
        costUsd: 1,
        startedAt: '2026-12-15T10:05:00Z',
        completedAt: null,
      },
    ])
  })
})

describe('costLevel', () => {
  test('warns from 80% of the cap', () => {
    expect(costLevel(3.99, 5)).toBe('ok')
    expect(costLevel(4.0, 5)).toBe('warn')
    expect(costLevel(3.9, 5)).toBe('ok')
  })

  test('is over above the cap', () => {
    expect(costLevel(5.01, 5)).toBe('over')
  })

  test('is ok without a cap or without a cost', () => {
    expect(costLevel(100, null)).toBe('ok')
    expect(costLevel(null, 5)).toBe('ok')
  })
})

describe('waitingReason', () => {
  test('planned phase waits for the plan reply', () => {
    expect(waitingReason(run())).toBe('plan ready — reply in chat')
  })

  test('awaiting cost_cap waits for the cap reply', () => {
    expect(waitingReason(run({ phase_status: { qa: 'pending' }, awaiting: 'cost_cap' }))).toBe(
      'cost cap reached — reply in chat',
    )
  })

  test('cost cap wins over a planned phase', () => {
    expect(waitingReason(run({ awaiting: 'cost_cap' }))).toBe('cost cap reached — reply in chat')
  })

  test('otherwise null', () => {
    expect(waitingReason(run({ phase_status: { qa: 'running' } }))).toBe(null)
  })
})

test('MARKER maps every status', () => {
  expect(MARKER).toEqual({ pending: '·', running: '▶', waiting: '⏸', completed: '✓', failed: '✗', skipped: '–' })
})

describe('finishedRows', () => {
  test('groups _telemetry.json phases[] by phase key, in order, with status, cost, agent and times', () => {
    const rows = finishedRows([
      { phase: 'business_analysis', aspect: null, agent: 'sdlc:business-analyst', agent_id: 'b1', status: 'completed', cost_usd: 0.3, started_at: '2026-12-15T10:00:00Z', completed_at: '2026-12-15T10:04:00Z' },
      { phase: 'development', aspect: 'backend', agent: 'sdlc:developer', agent_id: 'd1', status: 'completed', cost_usd: 1, started_at: '2026-12-15T10:05:00Z', completed_at: '2026-12-15T10:20:00Z' },
      { phase: 'development', aspect: 'backend', agent: 'sdlc:developer', agent_id: 'd2', status: 'failed', cost_usd: 0.5, started_at: '2026-12-15T10:21:00Z', completed_at: '2026-12-15T10:30:00Z' },
      'junk',
    ])
    expect(rows.map((r) => [r.key, r.label, r.status, r.costUsd, r.agentId, r.agentType])).toEqual([
      ['business_analysis', 'BA', 'completed', 0.3, 'b1', 'sdlc:business-analyst'],
      ['development/backend', 'Dev/backend', 'failed', 1.5, 'd2', 'sdlc:developer'],
    ])
    expect(rows[1]?.startedAt).toBe('2026-12-15T10:05:00Z')
    expect(rows[1]?.completedAt).toBe('2026-12-15T10:30:00Z')
  })

  test('keys passes as finalize-telemetry.sh does and labels the post-check fix pass', () => {
    const rows = finishedRows([
      { phase: 'development', aspect: 'backend', pass: 'plan', agent: 'sdlc:developer', status: 'completed' },
      { phase: 'qa', aspect: null, pass: 'acceptance', agent: 'sdlc:qa-engineer', status: 'completed' },
      { phase: 'development', aspect: 'backend', pass: 'implement', agent: 'sdlc:developer', status: 'completed' },
      { phase: 'qa', aspect: null, pass: null, agent: 'sdlc:qa-engineer', status: 'completed' },
      { phase: 'post_checks', aspect: null, pass: 'fix', agent: 'sdlc:developer', status: 'completed' },
    ])
    expect(rows.map((r) => r.label)).toEqual(['Dev/backend', 'QA/acceptance', 'QA', 'Checks/fix'])
  })

  test('no phases array gives no rows', () => {
    expect(finishedRows(undefined)).toEqual([])
  })
})
