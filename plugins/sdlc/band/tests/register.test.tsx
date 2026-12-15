import { describe, expect, mock, test } from 'claude-code/testing'

const NOW = Date.parse('2026-12-15T12:00:00Z')
const HOUR = 60 * 60 * 1000
const ROOT = '/work'
const RUN = `${ROOT}/.claude/.sdlc-run-active.json`

const BAND = {
  plugin: 'band',
  surface: 'terminal',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 120, scroll: { offset: 0, bodyRows: 12 }, view: {} },
} as const

type Result = { exitCode: number; stdout: string; stderr: string }

const ok = (stdout: string): Result => ({ exitCode: 0, stdout, stderr: '' })

const runJson = (over: Record<string, unknown> = {}, status: Record<string, string> = {}) =>
  JSON.stringify({
    schema_version: 2,
    task_slug: 'add-billing',
    started_at: new Date(NOW - HOUR).toISOString(),
    updated_at: new Date(NOW - 60_000).toISOString(),
    git_flow: { branch_name: 'feat/add-billing' },
    resolved_phases: [['business_analysis'], ['development'], ['qa']],
    phase_status: {
      business_analysis: 'completed',
      'development/backend': 'planned',
      'development/frontend': 'pending',
      ...status,
    },
    max_total_cost_usd: 5,
    ...over,
  })

const usageJson = (total = 0.31) =>
  JSON.stringify({
    dispatches: [{ agent_id: 'a1', agent_type: 'business-analyst', phase: 'business_analysis', aspect: null, status: 'completed', cost_usd: total }],
    total_cost_usd: total,
  })

type World = {
  files: Record<string, string>
  dirs: Record<string, string[]>
  env: Record<string, string>
  usage: Result
  git: Result
  argv: string[][]
  reads: string[]
  commands: { command: string; args: string }[]
  toasts: string[]
  opened: unknown[]
}

function setup(on: Parameters<Parameters<typeof test>[1]>[1], init: Partial<World> = {}) {
  const w: World = {
    files: {},
    dirs: {},
    env: { CLAUDE_PLUGIN_ROOT: '/plug', HOME: '/h' },
    usage: ok(usageJson()),
    git: { exitCode: 128, stdout: '', stderr: 'not a git repository' },
    argv: [],
    reads: [],
    commands: [],
    toasts: [],
    opened: [],
    ...init,
  }
  const clock = mock.clock(on, { now: NOW })
  mock.store(on)
  on('env.get', ($, e) => ({ value: w.env[e.name] }))
  on('fs.read', ($, e) => {
    w.reads.push(e.path)
    const hit = Object.keys(w.files).find((p) => e.path.endsWith(p))
    return hit === undefined ? ({ deny: 'ENOENT' } as never) : { value: w.files[hit] as string }
  })
  on('fs.list', ($, e) => {
    const hit = Object.keys(w.dirs).find((p) => e.path.endsWith(p))
    return hit === undefined
      ? ({ deny: 'ENOENT' } as never)
      : ({ value: (w.dirs[hit] ?? []).map((name) => ({ name, kind: 'dir', size: 0, isLink: false, mtimeMs: 0 })) } as never)
  })
  on('process.run', ($, e) => {
    w.argv.push(e.argv)
    if (e.argv[0] === 'git') return { value: w.git } as never
    if (e.argv[1]?.endsWith('/scripts/usage-report.sh')) return { value: w.usage } as never
    return { value: { exitCode: 1, stdout: '', stderr: '' } } as never
  })
  on('command.run', ($, e) => {
    w.commands.push({ command: e.command, args: e.args })
    return { text: '' }
  })
  on('ui.toast', ($, e) => {
    w.toasts.push(String(e.text))
    return { value: undefined }
  })
  on('ui.open', ($, e) => {
    w.opened.push(e)
    return { value: { isPlaced: true } } as never
  })
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  return { w, clock }
}

async function start($: Parameters<Parameters<typeof test>[1]>[0]) {
  await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
  return $.ui.mount(BAND as never)
}

const text = (pattern: RegExp | string) => ({ type: 'Text', text: pattern }) as const

describe('idle', () => {
  test('launcher: Start input, Batch and Discover buttons, no Doctor', async ($, on) => {
    setup(on)
    const ui = await start($)
    expect((await ui.find({ key: 'start' }))?.props).toMatchObject({ label: '▶ Start' })
    expect((await ui.find({ key: 'start' }))?.type).toBe('Input')
    expect((await ui.find({ key: 'batch' }))?.props).toMatchObject({ label: '⚡ Batch' })
    expect((await ui.find({ key: 'discover' }))?.props).toMatchObject({ label: '💡 Discover' })
    expect(await ui.find({ key: 'doctor' })).toBeUndefined()
    expect(await ui.find({ key: 'resume' })).toBeUndefined()
  })

  test('missing dependency in the home preflight cache shows the Doctor hint', async ($, on) => {
    setup(on, { files: { '/h/.claude/.sdlc-deps-preflight.json': JSON.stringify({ dependencies: [{ name: 'jq', status: 'missing' }] }) } })
    const ui = await start($)
    expect((await ui.find({ key: 'doctor' }))?.props).toMatchObject({ label: '⚠ missing dependencies' })
  })

  test('the plugin data preflight cache wins over the home fallback', async ($, on) => {
    const { w } = setup(on, {
      files: {
        '/data/deps-preflight.json': JSON.stringify({ dependencies: [{ name: 'jq', status: 'available' }] }),
        '/h/.claude/.sdlc-deps-preflight.json': JSON.stringify({ dependencies: [{ name: 'jq', status: 'missing' }] }),
      },
    })
    w.env.CLAUDE_PLUGIN_DATA = '/data'
    const ui = await start($)
    expect(await ui.find({ key: 'doctor' })).toBeUndefined()
  })

  test('buttons run the plugin commands; Start sends the trimmed text, an empty Start nothing', async ($, on) => {
    const { w } = setup(on, { files: { '/h/.claude/.sdlc-deps-preflight.json': JSON.stringify({ dependencies: [{ status: 'missing' }] }) } })
    const ui = await start($)
    await ui.input({ key: 'start', text: '   ' })
    expect(w.commands).toEqual([])
    await ui.input({ key: 'start', text: 'add billing' })
    await ui.press({ key: 'batch' })
    await ui.press({ key: 'discover' })
    await ui.press({ key: 'doctor' })
    expect(w.commands).toEqual([
      { command: 'sdlc:start', args: 'add billing' },
      { command: 'sdlc:batch', args: '' },
      { command: 'sdlc:discover', args: '' },
      { command: 'sdlc:doctor', args: '' },
    ])
  })
})

describe('resume', () => {
  test('a run with nothing running or waiting offers Resume', async ($, on) => {
    const { w } = setup(on, { files: { [RUN]: runJson({}, { 'development/backend': 'pending' }) } })
    const ui = await start($)
    expect((await ui.find({ key: 'resume' }))?.props).toMatchObject({ label: '↻ Resume "add-billing" — 1/4, stopped at Dev/backend, $0.31' })
    expect(await ui.find({ key: 'start' })).toBeDefined()
    await ui.press({ key: 'resume' })
    expect(w.commands).toEqual([{ command: 'sdlc:start', args: '--resume' }])
  })

  test('a stale run is offered for resume and says stale, even while waiting', async ($, on) => {
    setup(on, { files: { [RUN]: runJson({ updated_at: new Date(NOW - 7 * HOUR).toISOString() }) } })
    const ui = await start($)
    expect((await ui.find({ key: 'resume' }))?.props?.label).toMatch(/^↻ Resume "add-billing" — 1\/4, stopped at Dev\/backend, \$0\.31 · stale$/)
  })
})

describe('running', () => {
  test('one row with slug, branch, phase markers, cost and cap, then the waiting reason', async ($, on) => {
    setup(on, { files: { [RUN]: runJson() } })
    const ui = await start($)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    const labels = await Promise.all(
      ['business_analysis', 'development/backend', 'development/frontend', 'qa'].map(async (k) => (await ui.find({ key: `phase-add-billing-${k}` }))?.props?.label),
    )
    expect(labels).toEqual(['✓BA', '⏸Dev/backend', '·Dev/frontend', '·QA'])
    expect(await ui.find(text('$0.31 / $5.00'))).toBeDefined()
    expect(await ui.find(text('⏸ plan ready — reply in chat'))).toBeDefined()
    expect(await ui.find({ key: 'start' })).toBeUndefined()
  })

  test('cost turns warning at 80 % of the cap and error above it', async ($, on) => {
    const { w, clock } = setup(on, { files: { [RUN]: runJson() }, usage: ok(usageJson(4)) })
    const ui = await start($)
    expect((await ui.find(text('$4.00 / $5.00')))?.props).toMatchObject({ color: 'warning' })
    w.usage = ok(usageJson(5.5))
    await clock.advance(2000)
    expect((await ui.find(text('$5.50 / $5.00')))?.props).toMatchObject({ color: 'error' })
  })

  for (const [name, usage] of [
    ['exits 3', { exitCode: 3, stdout: '', stderr: 'jq required' }],
    ['prints no JSON', ok('not json')],
  ] as const) {
    test(`usage-report.sh ${name}: phases are still drawn, cost is —`, async ($, on) => {
      const { w } = setup(on, { files: { [RUN]: runJson() }, usage })
      const ui = await start($)
      expect(w.argv).toContainEqual(['bash', '/plug/scripts/usage-report.sh', 'add-billing', '--project-root', ROOT])
      expect((await ui.find({ key: 'phase-add-billing-business_analysis' }))?.props?.label).toBe('✓BA')
      expect(await ui.find(text('— / $5.00'))).toBeDefined()
    })
  }

  test('a truncated state file after a good render draws the previous view, without throwing', async ($, on) => {
    const { w, clock } = setup(on, { files: { [RUN]: runJson() } })
    const ui = await start($)
    w.files[RUN] = runJson().slice(0, 40)
    await clock.advance(2000)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    expect(await ui.find({ key: 'start' })).toBeUndefined()
  })

  test('turn end and subagent stop redraw without waiting for the tick', async ($, on) => {
    const { w } = setup(on, { files: { [RUN]: runJson() } })
    on('turn.complete', () => ({ text: '' }))
    on('classic.SubagentStop', () => ({}) as never)
    const ui = await start($)
    w.files[RUN] = runJson({}, { 'development/backend': 'running' })
    await $.turn.complete({ turnId: 't', reason: 'answer', answer: '', durationMs: 0, isAborted: false } as never)
    expect((await ui.find({ key: 'phase-add-billing-development/backend' }))?.props?.label).toBe('▶Dev/backend')
    w.files[RUN] = runJson({}, { 'development/backend': 'completed', 'development/frontend': 'running' })
    await $.classic.SubagentStop({ session_id: 's', transcript_path: '/t/s.jsonl', cwd: ROOT, agent_id: 'a2', agent_type: 'x', agent_transcript_path: '', stop_hook_active: false } as never)
    expect((await ui.find({ key: 'phase-add-billing-development/backend' }))?.props?.label).toBe('✓Dev/backend')
  })

  test('a phase marker opens the phase pane', async ($, on) => {
    const { w } = setup(on, { files: { [RUN]: runJson() } })
    const ui = await start($)
    await ui.press({ key: 'phase-add-billing-development/backend' })
    expect(w.opened).toEqual([{ id: 'sdlc-phase', title: 'SDLC · Dev/backend', focus: true, closeOnEscape: true }])
  })

  test('each transition toasts once, never on an unchanged redraw', async ($, on) => {
    const { w, clock } = setup(on, { files: { [RUN]: runJson({}, { 'development/backend': 'running' }) } })
    await start($)
    expect(w.toasts).toEqual([])
    w.files[RUN] = runJson({}, { 'development/backend': 'completed', 'development/frontend': 'planned' })
    await clock.advance(2000)
    await clock.advance(2000)
    expect(w.toasts).toEqual(['add-billing: Dev/backend done', 'add-billing: plan ready — reply in chat'])
  })
})

describe('finished', () => {
  test('after the state file goes, the telemetry gives the done row; × returns to idle', async ($, on) => {
    const { w, clock } = setup(on, { files: { [RUN]: runJson() } })
    const ui = await start($)
    delete w.files[RUN]
    w.files[`${ROOT}/docs/plans/add-billing/_telemetry.json`] = JSON.stringify({ pr_url: 'https://github.com/o/r/pull/57', total_cost_usd: 3.4 })
    await clock.advance(2000)
    expect(await ui.find(text('SDLC · add-billing ✓ done · $3.40 · PR #57'))).toBeDefined()
    expect(w.toasts).toEqual(['add-billing: finished · PR https://github.com/o/r/pull/57'])
    await ui.press({ key: 'dismiss' })
    expect(await ui.find({ key: 'start' })).toBeDefined()
    expect(await ui.find(text(/✓ done/))).toBeUndefined()
  })
})

describe('aborted', () => {
  test('an aborted run is not done and does not toast as finished', async ($, on) => {
    const { w, clock } = setup(on, { files: { [RUN]: runJson() } })
    const ui = await start($)
    delete w.files[RUN]
    w.files[`${ROOT}/docs/plans/add-billing/_telemetry.json`] = JSON.stringify({ aborted_at_phase: 'development', total_cost_usd: 1.2 })
    await clock.advance(2000)
    expect(await ui.find(text('SDLC · add-billing ✗ aborted at development · $1.20'))).toBeDefined()
    expect(await ui.find(text(/✓ done/))).toBeUndefined()
    expect(w.toasts).toEqual([])
  })
})

describe('between phases', () => {
  test('while the session works, a run with nothing dispatched yet shows as running, not Resume', async ($, on) => {
    setup(on, { files: { [RUN]: runJson({}, { 'development/backend': 'pending' }) } })
    await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: true } } as never)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    expect(await ui.find({ key: 'start' })).toBeUndefined()
    expect(await ui.find({ key: 'resume' })).toBeUndefined()
  })
})

describe('batch', () => {
  const porcelain = (n: number) =>
    [`worktree ${ROOT}`, 'HEAD a', '', ...Array.from({ length: n }, (_, i) => [`worktree /wt/t${i + 1}`, 'HEAD b', '']).flat()].join('\n')

  test('five fresh worktree runs: header, four task rows, +1 more', async ($, on) => {
    const files: Record<string, string> = {}
    for (let i = 1; i <= 5; i++) files[`/wt/t${i}/.claude/.sdlc-run-active.json`] = runJson({ task_slug: `task-${i}` }, { 'development/backend': 'running' })
    const { w } = setup(on, { files, git: ok(porcelain(5)), usage: ok(usageJson(0.5)) })
    const ui = await start($)
    expect(w.argv).toContainEqual(['git', '-C', ROOT, 'worktree', 'list', '--porcelain'])
    expect(await ui.find(text('SDLC batch · 5 tasks · $2.50'))).toBeDefined()
    for (let i = 1; i <= 4; i++) expect(await ui.find(text(`task-${i}`))).toBeDefined()
    expect(await ui.find(text('task-5'))).toBeUndefined()
    expect(await ui.find(text('+1 more'))).toBeDefined()
    expect((await ui.find({ key: 'phase-task-1-development/backend' }))?.props?.label).toBe('▶Dev/backend')
  })

  test('a batch task whose run file goes toasts finished with its own slug', async ($, on) => {
    const files: Record<string, string> = {}
    for (let i = 1; i <= 2; i++) files[`/wt/t${i}/.claude/.sdlc-run-active.json`] = runJson({ task_slug: `task-${i}` }, { 'development/backend': 'running' })
    const { w, clock } = setup(on, { files, git: ok(porcelain(2)) })
    await start($)
    delete w.files['/wt/t1/.claude/.sdlc-run-active.json']
    await clock.advance(2000)
    expect(w.toasts).toEqual([])
    w.files['/wt/t1/docs/plans/task-1/_telemetry.json'] = JSON.stringify({ pr_url: 'https://github.com/o/r/pull/8', total_cost_usd: 1 })
    await clock.advance(2000)
    await clock.advance(2000)
    expect(w.toasts).toEqual(['task-1: finished · PR https://github.com/o/r/pull/8'])
  })

  test('a batch after an undismissed done row: when the batch ends, its totals show, not the old row', async ($, on) => {
    const { w, clock } = setup(on, {
      files: { [RUN]: runJson(), [`${ROOT}/docs/plans/add-billing/_telemetry.json`]: JSON.stringify({ pr_url: 'https://github.com/o/r/pull/57', total_cost_usd: 3.4 }) },
    })
    const ui = await start($)
    delete w.files[RUN]
    await clock.advance(2000)
    expect(await ui.find(text(/add-billing ✓ done/))).toBeDefined()
    w.git = ok(porcelain(1))
    w.files['/wt/t1/.claude/.sdlc-run-active.json'] = runJson({ task_slug: 'task-1' }, { 'development/backend': 'running' })
    await clock.advance(2000)
    expect(await ui.find(text(/SDLC batch · 1 tasks/))).toBeDefined()
    delete w.files['/wt/t1/.claude/.sdlc-run-active.json']
    w.dirs[`${ROOT}/docs/plans/_batch`] = ['b1']
    w.files[`${ROOT}/docs/plans/_batch/b1/summary.json`] = JSON.stringify({ batch_run_id: 'b1', completed_at: '2026-12-15T11:00:00Z', tasks: [{}], total_cost_usd: 2 })
    await clock.advance(2000)
    expect(await ui.find(text('SDLC batch ✓ done · 1 tasks · $2.00'))).toBeDefined()
    expect(await ui.find(text(/add-billing ✓ done/))).toBeUndefined()
  })

  test('git exits 128 (not a repo): no batch rows, the idle launcher', async ($, on) => {
    setup(on, { git: { exitCode: 128, stdout: '', stderr: 'fatal' } })
    const ui = await start($)
    expect(await ui.find(text(/SDLC batch/))).toBeUndefined()
    expect(await ui.find({ key: 'start' })).toBeDefined()
  })

  test('a finished batch shows the newest summary totals until ×', async ($, on) => {
    const summary = (id: string, completed: string, tasks: number, cost: number) =>
      JSON.stringify({ batch_run_id: id, completed_at: completed, tasks: Array.from({ length: tasks }, () => ({})), total_cost_usd: cost })
    setup(on, {
      git: ok(porcelain(0)),
      dirs: { [`${ROOT}/docs/plans/_batch`]: ['b-old', 'b-new'] },
      files: {
        [`${ROOT}/docs/plans/_batch/b-old/summary.json`]: summary('b-old', '2026-12-14T10:00:00Z', 2, 1),
        [`${ROOT}/docs/plans/_batch/b-new/summary.json`]: summary('b-new', '2026-12-15T10:00:00Z', 3, 6.1),
      },
    })
    const ui = await start($)
    expect(await ui.find(text('SDLC batch ✓ done · 3 tasks · $6.10'))).toBeDefined()
    await ui.press({ key: 'dismiss' })
    expect(await ui.find(text(/SDLC batch/))).toBeUndefined()
    expect(await ui.find({ key: 'start' })).toBeDefined()
  })
})

describe('hide flag and stacking', () => {
  test('.sdlc-band = off (empty CLAUDE_CONFIG_DIR falls back to HOME): only what next(e) returns', async ($, on) => {
    const { w } = setup(on, { files: { '/h/.claude/.sdlc-band': 'off\n' } })
    w.env.CLAUDE_CONFIG_DIR = ''
    on('ui.render', ($, e) => {
      const { Text } = $.ui.resolve(e)
      return <Text>prompt only</Text>
    })
    const ui = await start($)
    expect(await ui.find(text('prompt only'))).toBeDefined()
    expect(await ui.find({ key: 'start' })).toBeUndefined()
    expect(w.reads.some((p) => p.endsWith('/h/.claude/.sdlc-band'))).toBe(true)
  })

  test('a hidden band fires no toasts, and toasts again once shown', async ($, on) => {
    const { w, clock } = setup(on, { files: { [RUN]: runJson({}, { 'development/backend': 'running' }), '/h/.claude/.sdlc-band': 'off' } })
    await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
    await clock.advance(2000)
    w.files[RUN] = runJson({}, { 'development/backend': 'completed', 'development/frontend': 'running' })
    await clock.advance(2000)
    expect(w.toasts).toEqual([])
    delete w.files['/h/.claude/.sdlc-band']
    w.files[RUN] = runJson({}, { 'development/backend': 'completed', 'development/frontend': 'completed', qa: 'running' })
    await clock.advance(2000)
    expect(w.toasts).toEqual(['add-billing: Dev/frontend done'])
  })

  test('another mod in the slot is stacked under ours', async ($, on) => {
    setup(on)
    on('ui.render', ($, e) => {
      const { Text } = $.ui.resolve(e)
      return <Text>other band</Text>
    })
    const ui = await start($)
    expect(await ui.find({ key: 'start' })).toBeDefined()
    expect(await ui.find(text('other band'))).toBeDefined()
    const tree = JSON.stringify(await ui.drawn())
    expect(tree.indexOf('"start"')).toBeLessThan(tree.indexOf('other band'))
    // The kit draws the other mod either way; our part must carry the next(e) result it handed us.
    const ours = JSON.stringify(((await ui.drawn()) as { children: { part?: { plugin: string } }[] }).children.find((c) => c.part?.plugin === 'band'))
    expect(ours).toContain('"type":"engine"')
  })
})
