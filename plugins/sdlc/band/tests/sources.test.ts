import { describe, expect, test } from 'claude-code/testing'

import {
  deliverable,
  flagFile,
  flagMode,
  parseBatchSummary,
  parseTelemetry,
  plansDir,
  preflightFiles,
  preflightMissing,
  tailArgv,
  telemetryFile,
  usageArgv,
  worktreeRoots,
} from '../sources'

describe('argv builders', () => {
  test('usageArgv runs usage-report.sh with slug and project root', () => {
    expect(usageArgv('/plug', '/repo', 'add-billing')).toEqual(['bash', '/plug/scripts/usage-report.sh', 'add-billing', '--project-root', '/repo'])
  })

  test('tailArgv tails the subagent transcript next to the session transcript', () => {
    expect(tailArgv('/h/.claude/projects/p/sess-1.jsonl', 'sess-1', 'ag9')).toEqual([
      'tail',
      '-c',
      '65536',
      '/h/.claude/projects/p/sess-1/subagents/agent-ag9.jsonl',
    ])
    expect(tailArgv('/t/s.jsonl', 's', 'a', 10)[2]).toBe('10')
  })

  test('ids and slugs outside [A-Za-z0-9_-] build no argv and no path', () => {
    expect(tailArgv('/t/s.jsonl', 's', '../../etc/passwd')).toEqual([])
    expect(tailArgv('/t/s.jsonl', 's/x', 'a1')).toEqual([])
    expect(tailArgv('/t/6f1c-uuid.jsonl', '6f1c-uuid', 'a07707eb6c8ed4e97')).toHaveLength(4)
    expect(usageArgv('/plug', '/repo', '../x')).toEqual([])
    expect(telemetryFile('/repo', '../../x')).toBeNull()
    expect(plansDir('/repo', 'a b')).toBeNull()
    expect(plansDir('/repo', 'add-billing')).toBe('/repo/docs/plans/add-billing')
  })
})

describe('worktreeRoots', () => {
  const porcelain = ['worktree /repo', 'HEAD abc', 'branch refs/heads/main', '', 'worktree /repo/wt/one', 'HEAD def', '', 'worktree /repo/wt with space', 'HEAD cba', ''].join('\n')

  test('lists worktree paths and excludes the root', () => {
    expect(worktreeRoots(porcelain, '/repo')).toEqual(['/repo/wt/one', '/repo/wt with space'])
  })

  test('empty output gives no roots', () => {
    expect(worktreeRoots('', '/repo')).toEqual([])
  })
})

describe('preflightMissing', () => {
  const cache = (...statuses: string[]) => JSON.stringify({ dependencies: statuses.map((status) => ({ name: 'd', status })) })

  test('true when any dependency is missing', () => {
    expect(preflightMissing(cache('available', 'missing'))).toBe(true)
  })

  test('false when all are available, or the text is empty or invalid', () => {
    expect(preflightMissing(cache('available'))).toBe(false)
    expect(preflightMissing('')).toBe(false)
    expect(preflightMissing('oops')).toBe(false)
    expect(preflightMissing('{"error":"jq required"}')).toBe(false)
  })

  test('files: plugin data first, then the home fallback', () => {
    expect(preflightFiles('/data', '/h')).toEqual(['/data/deps-preflight.json', '/h/.claude/.sdlc-deps-preflight.json'])
    expect(preflightFiles(undefined, '/h')).toEqual(['/h/.claude/.sdlc-deps-preflight.json'])
  })
})

describe('hide flag', () => {
  test('off and min, trimmed; anything else is on', () => {
    expect(flagMode('off\n')).toBe('off')
    expect(flagMode(' min ')).toBe('min')
    expect(flagMode('on')).toBe('on')
    expect(flagMode('')).toBe('on')
    expect(flagMode(null)).toBe('on')
  })

  test('file lives in CLAUDE_CONFIG_DIR, else HOME/.claude', () => {
    expect(flagFile('/cfg', '/h')).toBe('/cfg/.sdlc-band')
    expect(flagFile(undefined, '/h')).toBe('/h/.claude/.sdlc-band')
    expect(flagFile('', '/h')).toBe('/h/.claude/.sdlc-band')
  })
})

describe('parseTelemetry', () => {
  test('reads pr_url and total_cost_usd', () => {
    expect(parseTelemetry(JSON.stringify({ pr_url: 'https://github.com/o/r/pull/7', total_cost_usd: 2.25 }))).toEqual({
      prUrl: 'https://github.com/o/r/pull/7',
      totalCostUsd: 2.25,
      abortedAt: null,
      rows: [],
    })
  })

  test('absent fields become null; unparseable text is null', () => {
    expect(parseTelemetry('{"phases":[]}')).toEqual({ prUrl: null, totalCostUsd: null, abortedAt: null, rows: [] })
    expect(parseTelemetry('{"aborted_at_phase":"qa"}')?.abortedAt).toBe('qa')
    expect(parseTelemetry('{"pr_url":')).toBeNull()
  })

  test('file path', () => {
    expect(telemetryFile('/repo', 'add-billing')).toBe('/repo/docs/plans/add-billing/_telemetry.json')
  })
})

describe('parseBatchSummary', () => {
  test('reads id, completion time, task count and total cost', () => {
    const text = JSON.stringify({ batch_run_id: 'b1', completed_at: '2026-12-15T10:00:00Z', tasks: [{}, {}], total_cost_usd: 6.1 })
    expect(parseBatchSummary(text)).toEqual({ id: 'b1', completedAt: '2026-12-15T10:00:00Z', tasks: 2, totalCostUsd: 6.1 })
  })

  test('no batch_run_id or invalid JSON is null; missing fields default', () => {
    expect(parseBatchSummary('{"tasks":[]}')).toBeNull()
    expect(parseBatchSummary('{"batch_run_id":')).toBeNull()
    expect(parseBatchSummary('{"batch_run_id":"b"}')).toEqual({ id: 'b', completedAt: '', tasks: 0, totalCostUsd: null })
  })
})

describe('deliverable', () => {
  const names = ['01-business-analysis.md', '02-development-plan-backend.md', '02-development-backend.md', '02-development-plan-frontend.md', '03-qa.md', '_usage.jsonl']

  test('the exact phase file wins over its plan', () => {
    expect(deliverable(names, 'development/backend')).toBe('02-development-backend.md')
    expect(deliverable(names, 'business_analysis')).toBe('01-business-analysis.md')
    expect(deliverable(names, 'qa')).toBe('03-qa.md')
  })

  test('else the first file of that phase and aspect, e.g. the plan of a planned phase', () => {
    expect(deliverable(names, 'development/frontend')).toBe('02-development-plan-frontend.md')
    expect(deliverable(['02-development.md', '02-development-plan.md'], 'development')).toBe('02-development.md')
  })

  test('none for a phase without a file', () => {
    expect(deliverable(names, 'documentation')).toBeNull()
    expect(deliverable(names, 'development/mobile')).toBeNull()
  })
})
