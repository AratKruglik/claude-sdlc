import { describe, expect, test } from 'claude-code/testing'

import { BAND, HOUR, NOW, ROOT, RUN, ok, runJson, setup, start, text, usageJson } from './world'


describe('idle', () => {
  test('launcher: Start, Batch and Discover modes over one task field, no Doctor', async ($, on) => {
    setup(on)
    const ui = await start($)
    expect((await ui.find({ key: 'task' }))?.props).toMatchObject({ label: '▶ Start', placeholder: 'describe the task', rows: 1 })
    expect((await ui.find({ key: 'task' }))?.type).toBe('Input')
    expect((await ui.find({ key: 'mode-start' }))?.props?.plain).toBeUndefined()
    expect((await ui.find({ key: 'mode-batch' }))?.props).toMatchObject({ label: '⚡ Batch', plain: true })
    expect((await ui.find({ key: 'mode-discover' }))?.props).toMatchObject({ label: '💡 Discover', plain: true })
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

  test('an empty field sends nothing; Doctor runs its command', async ($, on) => {
    const { w } = setup(on, { files: { '/h/.claude/.sdlc-deps-preflight.json': JSON.stringify({ dependencies: [{ status: 'missing' }] }) } })
    const ui = await start($)
    await ui.input({ key: 'task', text: '   ' })
    expect(w.commands).toEqual([])
    await ui.press({ key: 'doctor' })
    expect(w.commands).toEqual([{ command: 'sdlc:doctor', args: '' }])
  })

  test('Batch mode sends one quoted task per line; Discover sends the idea; the field empties', async ($, on) => {
    const { w } = setup(on)
    const ui = await start($)
    await ui.press({ key: 'mode-batch' })
    expect((await ui.find({ key: 'task' }))?.props).toMatchObject({ label: '⚡ Batch', placeholder: 'one task per line' })
    await ui.input({ key: 'task', text: 'add billing\n\n  fix the "login" redirect \n' })
    await ui.press({ key: 'mode-discover' })
    await ui.input({ key: 'task', text: '  shared grocery lists  ' })
    expect(w.commands).toEqual([
      { command: 'sdlc:batch', args: '"add billing" "fix the \\"login\\" redirect"' },
      { command: 'sdlc:discover', args: 'shared grocery lists' },
    ])
    expect((await ui.find({ key: 'task' }))?.props).toMatchObject({ value: '', rows: 1 })
    expect(await ui.find(text(/starting/))).toBeUndefined()
  })

  test('the composer column grows and 📎 stays beside the modes', async ($, on) => {
    setup(on)
    const ui = await start($)
    expect(JSON.stringify(await ui.drawn())).toContain('"flexGrow":1')
    expect(await ui.find({ key: 'attach' })).toBeDefined()
    expect(await ui.find({ key: 'collapse' })).toBeDefined()
  })

  test('📎 moves the draft into the main prompt as the slash command and empties the field', async ($, on) => {
    const { w } = setup(on)
    const ui = await start($)
    await ui.input({ key: 'task', text: '  add billing  ', kind: 'change' })
    await ui.press({ key: 'attach' })
    expect(w.fills).toEqual(['/sdlc:start add billing'])
    expect(w.fillModes).toEqual(['append'])
    expect((await ui.find({ key: 'task' }))?.props).toMatchObject({ value: '', rows: 1 })
    expect(w.commands).toEqual([])
    expect(await ui.find(text(/starting/))).toBeUndefined()
  })

  test('📎 formats Batch and Discover drafts like Enter does', async ($, on) => {
    const { w } = setup(on)
    const ui = await start($)
    await ui.press({ key: 'mode-batch' })
    await ui.input({ key: 'task', text: 'add billing\n\n  fix the "login" redirect \n', kind: 'change' })
    await ui.press({ key: 'attach' })
    await ui.press({ key: 'mode-discover' })
    await ui.input({ key: 'task', text: '  shared grocery lists  ', kind: 'change' })
    await ui.press({ key: 'attach' })
    expect(w.fills).toEqual(['/sdlc:batch "add billing" "fix the \\"login\\" redirect"', '/sdlc:discover shared grocery lists'])
  })

  test('📎 with an empty draft fills just the command prefix', async ($, on) => {
    const { w } = setup(on)
    const ui = await start($)
    await ui.press({ key: 'attach' })
    expect(w.fills).toEqual(['/sdlc:start '])
  })

  test('📎 keeps the draft when the prompt rejects the fill', async ($, on) => {
    const { w } = setup(on)
    w.fillOk = false
    const ui = await start($)
    await ui.input({ key: 'task', text: 'add\nbilling', kind: 'change' })
    await ui.press({ key: 'attach' })
    expect((await ui.find({ key: 'task' }))?.props).toMatchObject({ value: 'add\nbilling' })
  })

  test('📎 does not overwrite a non-empty main prompt', async ($, on) => {
    const { w } = setup(on)
    w.promptText = 'mine'
    const ui = await start($)
    await ui.input({ key: 'task', text: 'add\nbilling', kind: 'change' })
    await ui.press({ key: 'attach' })
    expect(w.fills).toEqual([])
    expect((await ui.find({ key: 'task' }))?.props).toMatchObject({ value: 'add\nbilling' })
    expect(w.toasts).toEqual(['SDLC band: clear the prompt box first, the draft stays here'])
  })

  test('Enter still runs the command and does not touch the main prompt', async ($, on) => {
    const { w } = setup(on)
    const ui = await start($)
    await ui.input({ key: 'task', text: 'add billing', kind: 'submit' })
    expect(w.commands).toHaveLength(1)
    expect(w.fills).toEqual([])
  })

  test('the field grows with its text up to six rows', async ($, on) => {
    setup(on)
    const ui = await start($)
    await ui.input({ key: 'task', text: 'a\nb\nc', kind: 'change' })
    expect((await ui.find({ key: 'task' }))?.props).toMatchObject({ rows: 3, value: 'a\nb\nc' })
    await ui.input({ key: 'task', text: 'x'.repeat(2000), kind: 'change' })
    expect((await ui.find({ key: 'task' }))?.props?.rows).toBe(6)
  })
})

describe('resume', () => {
  test('a run with nothing running or waiting offers Resume', async ($, on) => {
    const { w } = setup(on, { files: { [RUN]: runJson({}, { 'development/backend': 'pending' }) } })
    const ui = await start($)
    expect((await ui.find({ key: 'resume' }))?.props).toMatchObject({ label: '↻ Resume "add-billing" — 1/4, stopped at Dev/backend, $0.31' })
    expect(await ui.find({ key: 'task' })).toBeDefined()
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
    setup(on, { panel: false, files: { [RUN]: runJson() } })
    const ui = await start($)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    const labels = await Promise.all(
      ['business_analysis', 'development/backend', 'development/frontend', 'qa'].map(async (k) => (await ui.find({ key: `phase-add-billing-${k}` }))?.props?.label),
    )
    expect(labels).toEqual(['✓BA', '⏸Dev/backend', '·Dev/frontend', '·QA'])
    expect(await ui.find(text('$0.31 / $5.00'))).toBeDefined()
    expect(await ui.find(text('⏸ plan ready — reply in chat'))).toBeDefined()
    expect(await ui.find({ key: 'task' })).toBeUndefined()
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
      const { w } = setup(on, { panel: false, files: { [RUN]: runJson() }, usage })
      const ui = await start($)
      expect(w.argv).toContainEqual(['bash', '/plug/scripts/usage-report.sh', 'add-billing', '--project-root', ROOT])
      expect((await ui.find({ key: 'phase-add-billing-business_analysis' }))?.props?.label).toBe('✓BA')
      expect(await ui.find(text('— / $5.00'))).toBeDefined()
    })
  }

  test('a truncated state file after a good render draws the previous view, without throwing', async ($, on) => {
    const { w, clock } = setup(on, { panel: false, files: { [RUN]: runJson() } })
    const ui = await start($)
    w.files[RUN] = runJson().slice(0, 40)
    await clock.advance(2000)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    expect(await ui.find({ key: 'task' })).toBeUndefined()
  })

  test('turn end and subagent stop redraw without waiting for the tick', async ($, on) => {
    const { w } = setup(on, { panel: false, files: { [RUN]: runJson() } })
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
    const { w } = setup(on, { panel: false, files: { [RUN]: runJson() } })
    const ui = await start($)
    await ui.press({ key: 'phase-add-billing-development/backend' })
    expect(w.opened).toEqual([{ id: 'sdlc-run', title: 'SDLC run', columns: 44 }])
  })

  test('a running phase shows its subagent in the main view; a refused view falls back to the pane', async ($, on) => {
    const usage = JSON.stringify({
      dispatches: [{ agent_id: 'a7', agent_type: 'developer', phase: 'development', aspect: 'backend', status: 'running', cost_usd: null }],
      total_cost_usd: 0,
    })
    const { w } = setup(on, { panel: false, files: { [RUN]: runJson({}, { 'development/backend': 'running' }) }, usage: ok(usage) })
    const ui = await start($)
    await ui.press({ key: 'phase-add-billing-development/backend' })
    expect(w.views).toEqual([{ agentId: 'a7' }])
    expect(w.opened).toEqual([])
    w.viewDeny = 'no such agent'
    await ui.press({ key: 'phase-add-billing-development/backend' })
    expect(w.opened).toHaveLength(1)
  })

  test('while a subagent is in view, ← main brings the main conversation back', async ($, on) => {
    const { w } = setup(on, { files: { [RUN]: runJson() } })
    await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, view: { agentId: 'a7' } } } as never)
    await ui.press({ key: 'main' })
    expect(w.views).toEqual([{}])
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
    expect(await ui.find({ key: 'task' })).toBeDefined()
    expect(await ui.find(text(/✓ done/))).toBeUndefined()
  })

  test('a re-run with the same slug after × shows its done row again', async ($, on) => {
    const telemetry = `${ROOT}/docs/plans/add-billing/_telemetry.json`
    const { w, clock } = setup(on, { files: { [RUN]: runJson() } })
    const ui = await start($)
    delete w.files[RUN]
    w.files[telemetry] = JSON.stringify({ total_cost_usd: 3.4 })
    await clock.advance(2000)
    await ui.press({ key: 'dismiss' })
    expect(await ui.find(text(/✓ done/))).toBeUndefined()
    delete w.files[telemetry]
    w.files[RUN] = runJson({}, { 'development/backend': 'running' })
    await clock.advance(2000)
    delete w.files[RUN]
    w.files[telemetry] = JSON.stringify({ total_cost_usd: 4.1 })
    await clock.advance(2000)
    expect(await ui.find(text('SDLC · add-billing ✓ done · $4.10'))).toBeDefined()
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

describe('brief interview', () => {
  test('a run file written before the interview shows every phase and the wait, from the first second', async ($, on) => {
    setup(on, { panel: false, files: { [RUN]: runJson({ awaiting: 'brief' }, { business_analysis: 'pending' }) } })
    const ui = await start($)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    expect(await ui.find(text('⏸ brief interview — reply in chat'))).toBeDefined()
    expect(await ui.find({ key: 'resume' })).toBeUndefined()
  })
})

describe('cost cap', () => {
  test('the cost-cap prompt shows the running row with ⏸ on the next phase and its reason, never Resume; one toast', async ($, on) => {
    const capped = { 'development/backend': 'completed', 'development/frontend': 'pending' }
    const { w, clock } = setup(on, { panel: false, files: { [RUN]: runJson({}, { 'development/backend': 'running' }) } })
    const ui = await start($)
    w.files[RUN] = runJson({ awaiting: 'cost_cap' }, capped)
    await clock.advance(2000)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    const labels = await Promise.all(
      ['business_analysis', 'development/backend', 'development/frontend', 'qa'].map(async (k) => (await ui.find({ key: `phase-add-billing-${k}` }))?.props?.label),
    )
    expect(labels).toEqual(['✓BA', '✓Dev/backend', '⏸Dev/frontend', '·QA'])
    expect(await ui.find(text('⏸ cost cap reached — reply in chat'))).toBeDefined()
    expect(await ui.find({ key: 'resume' })).toBeUndefined()
    expect(await ui.find({ key: 'task' })).toBeUndefined()
    await clock.advance(2000)
    expect(w.toasts).toEqual(['add-billing: Dev/backend done', 'add-billing: cost cap reached — reply in chat'])
  })
})

describe('between phases', () => {
  test('while the session works, a run with nothing dispatched yet shows as running, not Resume', async ($, on) => {
    setup(on, { panel: false, files: { [RUN]: runJson({}, { 'development/backend': 'pending' }) } })
    await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: true } } as never)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    expect(await ui.find({ key: 'task' })).toBeUndefined()
    expect(await ui.find({ key: 'resume' })).toBeUndefined()
  })
})

describe('batch', () => {
  const porcelain = (n: number) =>
    [`worktree ${ROOT}`, 'HEAD a', '', ...Array.from({ length: n }, (_, i) => [`worktree /wt/t${i + 1}`, 'HEAD b', '']).flat()].join('\n')

  test('five fresh worktree runs: header, four task rows, +1 more', async ($, on) => {
    const files: Record<string, string> = {}
    for (let i = 1; i <= 5; i++) files[`/wt/t${i}/.claude/.sdlc-run-active.json`] = runJson({ task_slug: `task-${i}` }, { 'development/backend': 'running' })
    const { w } = setup(on, { panel: false, files, git: ok(porcelain(5)), usage: ok(usageJson(0.5)) })
    const ui = await start($)
    expect(w.argv).toContainEqual(['git', '-C', ROOT, 'worktree', 'list', '--porcelain'])
    expect(await ui.find(text('SDLC batch · 5 tasks · $2.50'))).toBeDefined()
    for (let i = 1; i <= 4; i++) expect(await ui.find(text(`task-${i}`))).toBeDefined()
    expect(await ui.find(text('task-5'))).toBeUndefined()
    expect((await ui.find({ key: 'more' }))?.props).toMatchObject({ label: '+1 more' })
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
    await clock.advance(5 * 2000)
    expect(await ui.find(text(/SDLC batch · 1 tasks/))).toBeDefined()
    delete w.files['/wt/t1/.claude/.sdlc-run-active.json']
    w.dirs[`${ROOT}/docs/plans/_batch`] = ['b1']
    w.files[`${ROOT}/docs/plans/_batch/b1/summary.json`] = JSON.stringify({ batch_run_id: 'b1', completed_at: '2026-12-15T11:00:00Z', tasks: [{}], total_cost_usd: 2 })
    await clock.advance(2000)
    expect(await ui.find(text('SDLC batch ✓ done · 1 tasks · $2.00'))).toBeDefined()
    expect(await ui.find(text(/add-billing ✓ done/))).toBeUndefined()
  })

  test('with no run, batch discovery (git spawn, summary scan) runs on every 5th tick only', async ($, on) => {
    const { w, clock } = setup(on, { git: ok(porcelain(0)) })
    await start($)
    const gitCalls = () => w.argv.filter((a) => a[0] === 'git').length
    const atStart = gitCalls()
    expect(atStart).toBeGreaterThan(0)
    for (let i = 0; i < 4; i++) await clock.advance(2000)
    expect(gitCalls()).toBe(atStart)
    await clock.advance(2000)
    expect(gitCalls()).toBe(atStart + 1)
  })

  test('git exits 128 (not a repo): no batch rows, the idle launcher', async ($, on) => {
    setup(on, { git: { exitCode: 128, stdout: '', stderr: 'fatal' } })
    const ui = await start($)
    expect(await ui.find(text(/SDLC batch/))).toBeUndefined()
    expect(await ui.find({ key: 'task' })).toBeDefined()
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
    expect(await ui.find({ key: 'task' })).toBeDefined()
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
    expect(await ui.find({ key: 'task' })).toBeUndefined()
    expect(w.reads.some((p) => p.endsWith('/h/.claude/.sdlc-band'))).toBe(true)
  })

  test('a hidden band does no work and fires no toasts; shown again, it toasts what changes after', async ($, on) => {
    const { w, clock } = setup(on, { files: { [RUN]: runJson({}, { 'development/backend': 'running' }), '/h/.claude/.sdlc-band': 'off' } })
    await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
    await clock.advance(2000)
    w.files[RUN] = runJson({}, { 'development/backend': 'completed', 'development/frontend': 'running' })
    await clock.advance(2000)
    expect(w.toasts).toEqual([])
    expect(w.argv).toEqual([])
    expect(w.reads.filter((p) => p !== '/h/.claude/.sdlc-band')).toEqual([])
    delete w.files['/h/.claude/.sdlc-band']
    await clock.advance(2000)
    expect(w.toasts).toEqual([])
    w.files[RUN] = runJson({}, { 'development/backend': 'completed', 'development/frontend': 'completed', qa: 'running' })
    await clock.advance(2000)
    expect(w.toasts).toEqual(['add-billing: Dev/frontend done'])
  })

  test('hiding a drawn band takes it off at the next tick', async ($, on) => {
    const { w, clock } = setup(on)
    const ui = await start($)
    expect(await ui.find({ key: 'task' })).toBeDefined()
    w.files['/h/.claude/.sdlc-band'] = 'off'
    await clock.advance(2000)
    expect(await ui.find({ key: 'task' })).toBeUndefined()
  })

  test('another mod in the slot is stacked under ours', async ($, on) => {
    setup(on)
    on('ui.render', ($, e) => {
      const { Text } = $.ui.resolve(e)
      return <Text>other band</Text>
    })
    const ui = await start($)
    expect(await ui.find({ key: 'task' })).toBeDefined()
    expect(await ui.find(text('other band'))).toBeDefined()
    const tree = JSON.stringify(await ui.drawn())
    expect(tree.indexOf('"start"')).toBeLessThan(tree.indexOf('other band'))
    // The kit draws the other mod either way; our part must carry the next(e) result it handed us.
    const ours = JSON.stringify(((await ui.drawn()) as { children: { part?: { plugin: string } }[] }).children.find((c) => c.part?.plugin === 'band'))
    expect(ours).toContain('"type":"engine"')
  })
})

describe('starting', () => {
  test('Start sends the trimmed task, clears the field and shows the task until the run file appears', async ($, on) => {
    const { w } = setup(on, { panel: false })
    on('turn.complete', () => ({ text: '' }))
    const ui = await start($)
    await ui.input({ key: 'task', text: '  add billing  ' })
    expect(w.commands).toEqual([{ command: 'sdlc:start', args: 'add billing' }])
    expect(await ui.find(text('SDLC · starting "add billing" · ⏸ reply in chat'))).toBeDefined()
    expect(await ui.find({ key: 'task' })).toBeUndefined()

    w.files[RUN] = runJson({}, { business_analysis: 'running' })
    await $.turn.complete({ turnId: 't', reason: 'answer', answer: '', durationMs: 0, isAborted: false } as never)
    expect(await ui.find(text('SDLC · add-billing · feat/add-billing'))).toBeDefined()
    expect(await ui.find(text(/starting/))).toBeUndefined()

    delete w.files[RUN]
    await $.turn.complete({ turnId: 't2', reason: 'answer', answer: '', durationMs: 0, isAborted: false } as never)
    expect((await ui.find({ key: 'task' }))?.props).toMatchObject({ value: '' })
  })

  test('while the session works before the run file, the band says it is preparing; × returns the launcher', async ($, on) => {
    setup(on)
    await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: true } } as never)
    await ui.input({ key: 'task', text: 'add billing' })
    expect(await ui.find(text('SDLC · starting "add billing" · ▶ preparing the run'))).toBeDefined()
    await ui.press({ key: 'dismiss' })
    expect(await ui.find({ key: 'task' })).toBeDefined()
  })

  test('a typed /sdlc:start shows the task too; --resume does not', async ($, on) => {
    setup(on)
    on('classic.UserPromptSubmit', () => ({}) as never)
    const ui = await start($)
    const prompt = (p: string) =>
      $.classic.UserPromptSubmit({ session_id: 's', transcript_path: '/t/s.jsonl', cwd: ROOT, prompt: p, hook_event_name: 'UserPromptSubmit' } as never)
    await prompt('/sdlc:start --resume')
    expect(await ui.find({ key: 'task' })).toBeDefined()
    await prompt('/sdlc:start fix the login redirect')
    expect(await ui.find(text('SDLC · starting "fix the login redirect" · ⏸ reply in chat'))).toBeDefined()
  })
})

describe('interrupted start', () => {
  test('an aborted turn before the run file returns the launcher; a finished turn keeps the starting row', async ($, on) => {
    on('turn.complete', () => ({ text: '' }))
    setup(on)
    const ui = await start($)
    await ui.input({ key: 'task', text: 'add billing' })
    await $.turn.complete({ turnId: 't', reason: 'answer', answer: '', durationMs: 0, isAborted: false } as never)
    expect(await ui.find(text(/SDLC · starting "add billing"/))).toBeDefined()
    await $.turn.complete({ turnId: 't2', reason: 'aborted', answer: '', durationMs: 0, isAborted: true } as never)
    expect(await ui.find(text(/starting/))).toBeUndefined()
    expect(await ui.find({ key: 'task' })).toBeDefined()
  })
})

describe('collapse', () => {
  const FLAG = '/h/.claude/.sdlc-band'

  test('[–] collapses to one line and saves min; [+] restores the launcher and clears the flag', async ($, on) => {
    const { w } = setup(on)
    const ui = await start($)
    await ui.press({ key: 'collapse' })
    expect(w.files[FLAG]).toBe('min')
    expect(await ui.find(text('SDLC ▸'))).toBeDefined()
    expect(await ui.find({ key: 'task' })).toBeUndefined()
    await ui.press({ key: 'expand' })
    expect(w.files[FLAG]).toBe('')
    expect(await ui.find({ key: 'task' })).toBeDefined()
  })

  test('collapsed, a running run shows progress and cost; one waiting on you says so', async ($, on) => {
    const { w, clock } = setup(on, { files: { [RUN]: runJson({}, { business_analysis: 'completed', 'development/backend': 'running' }), [FLAG]: 'min' } })
    const ui = await start($)
    expect(await ui.find(text(/^SDLC ▶ 1\/\d+ /))).toBeDefined()
    expect(await ui.find({ key: 'expand' })).toBeDefined()
    w.files[RUN] = runJson()
    await clock.advance(2000)
    expect(await ui.find(text('SDLC ⏸ reply in chat'))).toBeDefined()
  })

  test('switching the band off from a shown band toasts how to bring it back', async ($, on) => {
    const { w, clock } = setup(on)
    await start($)
    w.files[FLAG] = 'off'
    await clock.advance(2000)
    expect(w.toasts).toEqual(['SDLC band hidden — /sdlc:band on to show'])
  })
})
