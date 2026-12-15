import { describe, expect, test } from 'claude-code/testing'

import { BAND, NOW, PANEL, ROOT, RUN, ok, runJson, setup, start, text } from './world'

const SESSION_TRANSCRIPT = '/p/proj/s1.jsonl'
const DEV_TAIL = '/p/proj/s1/subagents/agent-dev1.jsonl'

const running = () => ({
  files: { [RUN]: runJson({}, { 'development/backend': 'running' }) },
  usage: ok(
    JSON.stringify({
      dispatches: [
        { agent_id: 'b1', agent_type: 'sdlc:business-analyst', phase: 'business_analysis', aspect: null, status: 'completed', cost_usd: 0.31, started_at: '2026-12-15T11:00:00Z', completed_at: '2026-12-15T11:02:00Z' },
        { agent_id: 'dev1', agent_type: 'sdlc:developer', phase: 'development', aspect: 'backend', status: 'running', cost_usd: null, started_at: new Date(NOW - 4 * 60 * 1000).toISOString(), completed_at: null },
      ],
      total_cost_usd: 0.31,
    }),
  ),
})

const toolUse = (name: string, input: Record<string, unknown>) =>
  JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } })

const docked = { ...BAND, viewport: { columns: 160, rows: 50, isFullscreen: true } }

describe('band with the run panel', () => {
  test('a running run is one line: slug, progress, cost, wait, ⇥ panel; no phase buttons', async ($, on) => {
    const { w } = setup(on, { files: { [RUN]: runJson() } })
    const ui = await start($)
    expect(await ui.find(text('SDLC · add-billing'))).toBeDefined()
    expect(await ui.find(text('1/4 · ⏸Dev/backend'))).toBeDefined()
    expect(await ui.find(text('$0.31 / $5.00'))).toBeDefined()
    expect(await ui.find(text('⏸ plan ready — reply in chat'))).toBeDefined()
    expect(await ui.find({ key: 'phase-add-billing-business_analysis' })).toBeUndefined()
    expect(w.opened).toEqual([])
    await ui.press({ key: 'panel' })
    expect(w.opened).toEqual([{ id: 'sdlc-run', title: 'SDLC run', columns: 44 }])
  })

  test('where panes dock, a run opens the panel once; closed, it stays closed until the next run', async ($, on) => {
    const { w, clock } = setup(on, running())
    await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
    await $.ui.mount(docked as never)
    expect(w.opened).toHaveLength(1)
    const panel = await $.ui.mount(PANEL as never)
    await panel.press({ key: 'close-panel' })
    expect(w.closed).toEqual(['sdlc-run'])
    await clock.advance(2000)
    await clock.advance(2000)
    expect(w.opened).toHaveLength(1)
    w.files[RUN] = runJson({ task_slug: 'next-task' }, { 'development/backend': 'running' })
    await clock.advance(2000)
    expect(w.opened).toHaveLength(2)
  })

  test('not docked (main screen), or the panel switched off: nothing opens on its own', async ($, on) => {
    const { w } = setup(on, { ...running(), panel: false })
    await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
    await $.ui.mount(docked as never)
    await $.ui.mount({ ...BAND, viewport: { columns: 160, rows: 50, isFullscreen: false } } as never)
    expect(w.opened).toEqual([])
  })
})

describe('run panel', () => {
  test('one line per phase with time and cost; the running one shows its agent, latest steps and a way to it', async ($, on) => {
    const { w } = setup(on, running())
    on('classic.UserPromptSubmit', () => ({}) as never)
    w.tails[DEV_TAIL] = ['cut', toolUse('Read', { file_path: '/w/a.ts' }), toolUse('Grep', { pattern: 'x' }), toolUse('Bash', { command: 'ls' }), toolUse('Read', { file_path: '/w/b.ts' })].join('\n')
    await start($)
    await $.classic.UserPromptSubmit({ session_id: 's1', transcript_path: SESSION_TRANSCRIPT, cwd: ROOT, prompt: '', hook_event_name: 'UserPromptSubmit' } as never)
    const panel = await $.ui.mount(PANEL as never)
    expect(await panel.find(text('add-billing'))).toBeDefined()
    expect(await panel.find(text('feat/add-billing'))).toBeDefined()
    expect((await panel.find({ key: 'phase-add-billing-business_analysis' }))?.props?.label).toBe('✓BA · 2m 00s · $0.31')
    expect((await panel.find({ key: 'phase-add-billing-development/backend' }))?.props?.label).toBe('▶Dev/backend · 4m 00s')
    expect((await panel.find({ key: 'phase-add-billing-qa' }))?.props?.label).toBe('·QA')
    expect(await panel.find(text('sdlc:developer'))).toBeDefined()
    expect(await panel.find(text('› Read a.ts'))).toBeUndefined()
    expect(await panel.find(text('› Read b.ts'))).toBeDefined()
    await panel.press({ key: 'agent-add-billing-development/backend' })
    expect(w.views).toEqual([{ agentId: 'dev1' }])
  })

  test('a phase drills in, ← run comes back', async ($, on) => {
    setup(on, running())
    await start($)
    const panel = await $.ui.mount(PANEL as never)
    await panel.press({ key: 'phase-add-billing-qa' })
    expect(await panel.find(text('not started'))).toBeDefined()
    await panel.press({ key: 'back' })
    expect(await panel.find({ key: 'phase-add-billing-qa' })).toBeDefined()
  })

  test('minimized to a desktop widget it is one glance line', async ($, on) => {
    setup(on, running())
    await start($)
    const widget = await $.ui.mount({ ...PANEL, surface: 'desktop', props: { ...PANEL.props, placement: 'widget' } } as never)
    expect(await widget.find(text('SDLC ▶ 1/4 $0.31 / $5.00'))).toBeDefined()
    expect(await widget.find({ key: 'close-panel' })).toBeUndefined()
  })

  test('with no run it says so', async ($, on) => {
    setup(on)
    await start($)
    const panel = await $.ui.mount(PANEL as never)
    expect(await panel.find(text('No SDLC run. Start one from the band.'))).toBeDefined()
  })
})
