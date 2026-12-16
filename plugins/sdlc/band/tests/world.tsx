import { mock, test } from 'claude-code/testing'

export const NOW = Date.parse('2026-12-15T12:00:00Z')
export const HOUR = 60 * 60 * 1000
export const ROOT = '/work'
export const RUN = `${ROOT}/.claude/.sdlc-run-active.json`

export const BAND = {
  plugin: 'band',
  surface: 'terminal',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 120, scroll: { offset: 0, bodyRows: 12 }, view: {} },
} as const

export type Result = { exitCode: number; stdout: string; stderr: string }

export const ok = (stdout: string): Result => ({ exitCode: 0, stdout, stderr: '' })

export const runJson = (over: Record<string, unknown> = {}, status: Record<string, string> = {}) =>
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

export const usageJson = (total = 0.31) =>
  JSON.stringify({
    dispatches: [{ agent_id: 'a1', agent_type: 'business-analyst', phase: 'business_analysis', aspect: null, status: 'completed', cost_usd: total }],
    total_cost_usd: total,
  })

export type World = {
  files: Record<string, string>
  dirs: Record<string, string[]>
  env: Record<string, string>
  usage: Result
  git: Result
  argv: string[][]
  reads: string[]
  commands: { command: string; args: string }[]
  views: unknown[]
  viewDeny: string | undefined
  toasts: string[]
  opened: unknown[]
  panes: string[]
  tails: Record<string, string>
  copies: unknown[]
  fills: string[]
  fillOk: boolean
  fillModes: unknown[]
  promptText: string
  panel: boolean
  closed: string[]
}

export function setup(on: Parameters<Parameters<typeof test>[1]>[1], init: Partial<World> = {}) {
  const w: World = {
    files: {},
    dirs: {},
    env: { CLAUDE_PLUGIN_ROOT: '/plug', HOME: '/h' },
    usage: ok(usageJson()),
    git: { exitCode: 128, stdout: '', stderr: 'not a git repository' },
    argv: [],
    reads: [],
    commands: [],
    views: [],
    viewDeny: undefined,
    toasts: [],
    opened: [],
    panes: [],
    tails: {},
    copies: [],
    fills: [],
    fillOk: true,
    fillModes: [],
    promptText: '',
    panel: true,
    closed: [],
    ...init,
  }
  const clock = mock.clock(on, { now: NOW })
  mock.store(on)
  on('env.get', ($, e) => ({ value: w.env[e.name] }))
  on('fs.read', ($, e) => {
    w.reads.push(e.path)
    if (e.path.endsWith('/.sdlc-band-panel')) return w.panel ? ({ deny: 'ENOENT' } as never) : { value: 'off\n' }
    const hit = Object.keys(w.files).find((p) => e.path.endsWith(p))
    return hit === undefined ? ({ deny: 'ENOENT' } as never) : { value: w.files[hit] as string }
  })
  on('fs.write', ($, e) => {
    w.files[e.path] = e.text
    return { value: undefined } as never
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
    if (e.argv[0] === 'tail') {
      const tail = w.tails[e.argv[3] ?? '']
      return { value: tail === undefined ? { exitCode: 1, stdout: '', stderr: 'No such file' } : ok(tail) } as never
    }
    return { value: { exitCode: 1, stdout: '', stderr: '' } } as never
  })
  on('command.run', ($, e) => {
    w.commands.push({ command: e.command, args: e.args })
    return { text: '' }
  })
  on('ui.view', ($, e) => {
    w.views.push(e)
    return { value: w.viewDeny === undefined ? {} : { deny: w.viewDeny } } as never
  })
  on('ui.toast', ($, e) => {
    w.toasts.push(String(e.text))
    return { value: undefined }
  })
  on('ui.open', ($, e) => {
    w.opened.push(e)
    if (!w.panes.includes(e.id)) w.panes.push(e.id)
    return { value: { isPlaced: true } } as never
  })
  on('ui.close', ($, e) => {
    w.closed.push(e.id)
    w.panes = w.panes.filter((id) => id !== e.id)
    return { value: undefined } as never
  })
  on('ui.panes', () => ({ value: w.panes.map((id) => ({ id, title: id, isShown: true, isFocused: false, isPlaced: true })) }) as never)
  on('ui.copy', ($, e) => {
    w.copies.push(e)
    return { value: { isCopied: true } } as never
  })
  on('prompt.fill', ($, e) => {
    w.fills.push(e.text)
    w.fillModes.push(e.mode)
    return { isFilled: w.fillOk } as never
  })
  on('prompt.read', () => ({ value: { text: w.promptText, cursor: 0 } }) as never)
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  return { w, clock }
}

export async function start($: Parameters<Parameters<typeof test>[1]>[0]) {
  await $.session.start({ cwd: ROOT, surface: 'terminal', isInteractive: true })
  return $.ui.mount(BAND as never)
}

export const text = (pattern: RegExp | string) => ({ type: 'Text', text: pattern }) as const

export const PANEL = {
  plugin: 'band',
  surface: 'terminal',
  component: 'Pane',
  requestId: 'sdlc-run',
  props: { title: 'SDLC run', isFocused: false, bodyColumns: 44, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
