import { describe, expect, test } from 'claude-code/testing'

import { NOW, ROOT, RUN, ok, runJson, setup, start, text } from './world'

const PANE = {
  plugin: 'band',
  surface: 'terminal',
  component: 'Pane',
  requestId: 'sdlc-run',
  props: { title: 'SDLC', isFocused: true, bodyColumns: 80, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

const SESSION_TRANSCRIPT = '/p/proj/s1.jsonl'
const DEV_TAIL = '/p/proj/s1/subagents/agent-dev1.jsonl'
const PLANS = `${ROOT}/docs/plans/add-billing`

type Mod = Parameters<Parameters<typeof test>[1]>
type Kit = Mod[0]
type On = Mod[1]

const usage = (dispatches: Record<string, unknown>[]) => ok(JSON.stringify({ dispatches, total_cost_usd: 1 }))

const devDispatch = (over: Record<string, unknown> = {}) => ({
  agent_id: 'dev1',
  agent_type: 'sdlc:developer',
  phase: 'development',
  aspect: 'backend',
  status: 'running',
  cost_usd: null,
  started_at: new Date(NOW - (3 * 60 + 12) * 1000).toISOString(),
  completed_at: null,
  ...over,
})

const toolUse = (name: string, input: Record<string, unknown>) =>
  JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } })

function stubClassic(on: On) {
  on('classic.UserPromptSubmit', () => ({}) as never)
}

async function prompt($: Kit) {
  await $.classic.UserPromptSubmit({ session_id: 's1', transcript_path: SESSION_TRANSCRIPT, cwd: ROOT, prompt: '', hook_event_name: 'UserPromptSubmit' } as never)
}

async function openPhase($: Kit, key: string) {
  const band = await start($)
  await prompt($)
  await band.press({ key })
  return $.ui.mount(PANE as never)
}

describe('phase pane', () => {
  test('running phase: agent, elapsed, the tail steps newest last, read with tail -c and never fs.read', async ($, on) => {
    const { w } = setup(on, { panel: false, viewDeny: 'not in the tasks list', files: { [RUN]: runJson({}, { 'development/backend': 'running' }) }, usage: usage([devDispatch()]) })
    stubClassic(on)
    w.tails[DEV_TAIL] = ['ial line cut by tail', toolUse('Read', { file_path: '/work/a.ts' }), toolUse('Bash', { command: 'ls -la' })].join('\n')
    const pane = await openPhase($, 'phase-add-billing-development/backend')
    expect(await pane.find(text('sdlc:developer · running · 3m 12s'))).toBeDefined()
    const tree = JSON.stringify(await pane.drawn())
    expect(tree.indexOf('Read a.ts')).toBeGreaterThan(-1)
    expect(tree.indexOf('Read a.ts')).toBeLessThan(tree.indexOf('Bash: ls -la'))
    expect(w.argv).toContainEqual(['tail', '-c', '65536', DEV_TAIL])
    expect(w.reads).not.toContain(DEV_TAIL)
  })

  test('while open and running, the tick refreshes the tail; once closed it stops tailing', async ($, on) => {
    const { w, clock } = setup(on, { panel: false, viewDeny: 'not in the tasks list', files: { [RUN]: runJson({}, { 'development/backend': 'running' }) }, usage: usage([devDispatch()]) })
    stubClassic(on)
    w.tails[DEV_TAIL] = toolUse('Read', { file_path: '/work/a.ts' })
    const pane = await openPhase($, 'phase-add-billing-development/backend')
    expect(await pane.find(text('Read a.ts'))).toBeDefined()
    w.tails[DEV_TAIL] = [toolUse('Read', { file_path: '/work/a.ts' }), toolUse('Grep', { pattern: 'invoice' })].join('\n')
    await clock.advance(2000)
    expect(await pane.find(text('Grep "invoice"'))).toBeDefined()
    w.panes = []
    w.argv = []
    await clock.advance(2000)
    expect(w.argv.filter((a) => a[0] === 'tail')).toEqual([])
  })

  test('when the run ends without telemetry, the pane says run ended and stops tailing', async ($, on) => {
    const { w, clock } = setup(on, { panel: false, viewDeny: 'not in the tasks list', files: { [RUN]: runJson({}, { 'development/backend': 'running' }) }, usage: usage([devDispatch()]) })
    stubClassic(on)
    w.tails[DEV_TAIL] = toolUse('Read', { file_path: '/work/a.ts' })
    const pane = await openPhase($, 'phase-add-billing-development/backend')
    expect(await pane.find(text(/running/))).toBeDefined()
    delete w.files[RUN]
    await clock.advance(2000)
    w.argv = []
    await clock.advance(2000)
    expect(w.argv.filter((a) => a[0] === 'tail')).toEqual([])
    expect(await pane.find(text(/running/))).toBeUndefined()
    expect(await pane.find(text('run ended'))).toBeDefined()
  })

  test('picking another phase while the pane is open redraws its body', async ($, on) => {
    setup(on, { panel: false, viewDeny: 'not in the tasks list', files: { [RUN]: runJson({}, { 'development/backend': 'running' }) }, usage: usage([devDispatch()]) })
    stubClassic(on)
    const band = await start($)
    await prompt($)
    await band.press({ key: 'phase-add-billing-development/backend' })
    const pane = await $.ui.mount(PANE as never)
    expect(await pane.find(text(/running/))).toBeDefined()
    await band.press({ key: 'phase-add-billing-qa' })
    expect(await pane.find(text('not started'))).toBeDefined()
  })

  test('finished phase: status, duration, cost, the deliverable path and Copy path', async ($, on) => {
    const done = devDispatch({ status: 'completed', cost_usd: 1.25, started_at: '2026-12-15T10:05:00Z', completed_at: '2026-12-15T10:20:00Z' })
    const { w } = setup(on, { panel: false, viewDeny: 'not in the tasks list',
      files: { [RUN]: runJson({}, { 'development/backend': 'completed', 'development/frontend': 'running' }) },
      usage: usage([done]),
      dirs: { [PLANS]: ['01-business-analysis.md', '02-development-plan-frontend.md', '02-development-plan-backend.md', '_usage.jsonl'] },
    })
    stubClassic(on)
    const pane = await openPhase($, 'phase-add-billing-development/backend')
    expect(await pane.find(text('completed · 15m 00s · $1.25'))).toBeDefined()
    expect(await pane.find(text('docs/plans/add-billing/02-development-plan-backend.md'))).toBeDefined()
    await pane.press({ key: 'copy-path' })
    expect(w.copies).toEqual([{ text: `${PLANS}/02-development-plan-backend.md`, surface: 'terminal' }])
    expect(w.argv.filter((a) => a[0] === 'tail')).toEqual([])
  })

  test('pending phase: not started', async ($, on) => {
    setup(on, { panel: false, viewDeny: 'not in the tasks list', files: { [RUN]: runJson({}, { 'development/backend': 'running' }) }, usage: usage([devDispatch()]) })
    stubClassic(on)
    const pane = await openPhase($, 'phase-add-billing-qa')
    expect(await pane.find(text('not started'))).toBeDefined()
  })

  test('another requestId goes to next(e)', async ($, on) => {
    setup(on, { panel: false, viewDeny: 'not in the tasks list' })
    on('ui.render', ($, e) => {
      const { Text } = $.ui.resolve(e)
      return <Text>engine</Text>
    })
    const pane = await $.ui.mount({ ...PANE, requestId: 'other' } as never)
    expect(await pane.find(text('engine'))).toBeDefined()
  })
})

describe('batch task pane', () => {
  const porcelain = (n: number) =>
    [`worktree ${ROOT}`, 'HEAD a', '', ...Array.from({ length: n }, (_, i) => [`worktree /wt/t${i + 1}`, 'HEAD b', '']).flat()].join('\n')

  test('a finished phase of a batch task uses that worktree root for the deliverable', async ($, on) => {
    const done = devDispatch({ status: 'completed', cost_usd: 2, started_at: '2026-12-15T10:00:00Z', completed_at: '2026-12-15T11:02:00Z' })
    const { w } = setup(on, { panel: false, viewDeny: 'not in the tasks list',
      git: ok(porcelain(1)),
      files: { '/wt/t1/.claude/.sdlc-run-active.json': runJson({ task_slug: 'task-1' }, { 'development/backend': 'completed', 'development/frontend': 'running' }) },
      usage: usage([done]),
      dirs: { '/wt/t1/docs/plans/task-1': ['02-development-backend.md', '02-development-plan-backend.md'] },
    })
    stubClassic(on)
    const pane = await openPhase($, 'phase-task-1-development/backend')
    expect(await pane.find(text('completed · 1h 02m · $2.00'))).toBeDefined()
    expect(await pane.find(text('docs/plans/task-1/02-development-backend.md'))).toBeDefined()
    await pane.press({ key: 'copy-path' })
    expect(w.copies).toEqual([{ text: '/wt/t1/docs/plans/task-1/02-development-backend.md', surface: 'terminal' }])
  })

  test("a running phase of a batch task tails the nested agent's transcript under the main session", async ($, on) => {
    const { w } = setup(on, { panel: false, viewDeny: 'not in the tasks list',
      git: ok(porcelain(1)),
      files: { '/wt/t1/.claude/.sdlc-run-active.json': runJson({ task_slug: 'task-1' }, { 'development/backend': 'running' }) },
      usage: usage([devDispatch()]),
    })
    stubClassic(on)
    w.tails[DEV_TAIL] = toolUse('Edit', { file_path: '/wt/t1/app.ts' })
    const pane = await openPhase($, 'phase-task-1-development/backend')
    expect(await pane.find(text('sdlc:developer · running · 3m 12s'))).toBeDefined()
    expect(await pane.find(text('Edit /wt/t1/app.ts'))).toBeDefined()
  })

  test('a batch task whose run file goes: its open pane says run ended and stops tailing', async ($, on) => {
    const files: Record<string, string> = {}
    for (let i = 1; i <= 2; i++) files[`/wt/t${i}/.claude/.sdlc-run-active.json`] = runJson({ task_slug: `task-${i}` }, { 'development/backend': 'running' })
    const { w, clock } = setup(on, { panel: false, viewDeny: 'not in the tasks list', files, git: ok(porcelain(2)), usage: usage([devDispatch()]) })
    stubClassic(on)
    w.tails[DEV_TAIL] = toolUse('Read', { file_path: '/wt/t1/a.ts' })
    const pane = await openPhase($, 'phase-task-1-development/backend')
    expect(await pane.find(text(/running/))).toBeDefined()
    delete w.files['/wt/t1/.claude/.sdlc-run-active.json']
    await clock.advance(2000)
    w.argv = []
    await clock.advance(2000)
    expect(w.argv.filter((a) => a[0] === 'tail')).toEqual([])
    expect(await pane.find(text(/running/))).toBeUndefined()
    expect(await pane.find(text('run ended'))).toBeDefined()
  })

  test('+N more opens the run panel listing every task; a phase there drills in and ← run comes back', async ($, on) => {
    const files: Record<string, string> = {}
    for (let i = 1; i <= 5; i++) files[`/wt/t${i}/.claude/.sdlc-run-active.json`] = runJson({ task_slug: `task-${i}` }, { 'development/backend': 'running' })
    const { w } = setup(on, { panel: false, viewDeny: 'not in the tasks list', files, git: ok(porcelain(5)), usage: usage([devDispatch()]) })
    const band = await start($)
    await band.press({ key: 'more' })
    expect(w.opened).toEqual([{ id: 'sdlc-run', title: 'SDLC run', columns: 44 }])
    const pane = await $.ui.mount(PANE as never)
    for (let i = 1; i <= 5; i++) expect(await pane.find(text(`task-${i}`))).toBeDefined()
    await pane.press({ key: 'phase-task-5-development/backend' })
    expect(w.opened).toHaveLength(1)
    expect(await pane.find(text(/running/))).toBeDefined()
    await pane.press({ key: 'back' })
    expect(await pane.find(text('task-1'))).toBeDefined()
  })
})

describe('done row', () => {
  test('keeps phase buttons from _telemetry.json; one opens the finished view', async ($, on) => {
    const { w, clock } = setup(on, { panel: false, viewDeny: 'not in the tasks list', files: { [RUN]: runJson({}, { 'development/backend': 'running' }) }, usage: usage([devDispatch()]) })
    stubClassic(on)
    const band = await start($)
    delete w.files[RUN]
    w.files[`${PLANS}/_telemetry.json`] = JSON.stringify({
      pr_url: 'https://github.com/o/r/pull/57',
      total_cost_usd: 3.4,
      phases: [
        { phase: 'business_analysis', aspect: null, agent: 'sdlc:business-analyst', agent_id: 'b1', status: 'completed', cost_usd: 0.4 },
        { phase: 'development', aspect: 'backend', agent: 'sdlc:developer', agent_id: 'dev1', status: 'completed', cost_usd: 3, started_at: '2026-12-15T10:05:00Z', completed_at: '2026-12-15T10:20:00Z' },
      ],
    })
    await clock.advance(2000)
    expect(await band.find(text('SDLC · add-billing ✓ done · $3.40 · PR #57'))).toBeDefined()
    expect((await band.find({ key: 'phase-add-billing-development/backend' }))?.props?.label).toBe('✓Dev/backend')
    await band.press({ key: 'phase-add-billing-development/backend' })
    const pane = await $.ui.mount(PANE as never)
    expect(await pane.find(text('completed · 15m 00s · $3.00'))).toBeDefined()
  })
})
