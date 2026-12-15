import type { EngineInterface, Register } from 'claude-code'

import { parseRunState, parseUsage, type PhaseRow, type RunState, type Usage } from './model'
import {
  type BatchSummary,
  deliverable,
  flagFile,
  flagMode,
  type BandMode,
  type Finished,
  parseBatchSummary,
  parseTelemetry,
  plansDir,
  preflightFiles,
  preflightMissing,
  runFile,
  TAIL_BYTES,
  tailArgv,
  telemetryFile,
  usageArgv,
  worktreeRoots,
  batchDir,
} from './sources'
import { transcriptSteps } from './steps'
import { toasts, type Snapshot } from './transitions'
import {
  IDLE,
  MAX_BATCH_ROWS,
  batchDoneText,
  batchHeader,
  costColor,
  costText,
  duration,
  finishedText,
  isActive,
  markerText,
  moreText,
  resumeText,
  startingText,
  collapsedText,
  COMPOSER,
  type Composer,
  composerRows,
  batchArgs,
  snapshots,
  toTask,
  usd,
  viewTasks,
  type Task,
  type View,
} from './view'

type Engine = EngineInterface
type Kit = ReturnType<Engine['ui']['resolve']>
function readOrNull(path: string, $: Engine): Promise<string | null> {
  return $.fs.read(path).catch(() => null)
}

async function home($: Engine): Promise<string | undefined> {
  return (await $.env.get('HOME').catch(() => undefined)) || (await $.env.get('USERPROFILE').catch(() => undefined))
}

async function pluginRoot($: Engine): Promise<string> {
  return (await $.env.get('CLAUDE_PLUGIN_ROOT').catch(() => undefined)) || $.plugin.root
}

// 'absent' means no run; null means the file is there but unreadable, e.g. read mid-write.
async function readRun($: Engine, root: string): Promise<RunState | null | 'absent'> {
  const text = await readOrNull(runFile(root), $)
  return text === null ? 'absent' : parseRunState(text, await $.clock.now().catch(() => Date.now()))
}

async function readUsage($: Engine, pluginDir: string, root: string, slug: string): Promise<Usage | null> {
  const argv = usageArgv(pluginDir, root, slug)
  if (argv.length === 0) return null
  const report = await $.process.run(argv).catch(() => null)
  return report === null || report.exitCode !== 0 ? null : parseUsage(report.stdout)
}

async function readFinished($: Engine, root: string, slug: string): Promise<Finished | null> {
  const file = telemetryFile(root, slug)
  const text = file === null ? null : await readOrNull(file, $)
  return text === null ? null : parseTelemetry(text)
}

// shortcut: only /sdlc:start writes the preflight cache, so a fresh install shows no hint until its first run and a fixed one keeps it until the next; whether CLAUDE_PLUGIN_DATA is set in the mod process is unverified, so check both in a real session.
async function missingDeps($: Engine): Promise<boolean> {
  const files = preflightFiles(await $.env.get('CLAUDE_PLUGIN_DATA').catch(() => undefined), await home($))
  for (const file of files) {
    const text = await readOrNull(file, $)
    if (text !== null) return preflightMissing(text)
  }
  return false
}

async function bandFlag($: Engine): Promise<string> {
  return flagFile(await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined), await home($))
}

async function bandMode($: Engine): Promise<BandMode> {
  return flagMode(await readOrNull(await bandFlag($), $))
}

// The flag file, not $.store, holds the mode: /sdlc:band writes the same file from a shell.
async function setMode($: Engine, mode: BandMode): Promise<void> {
  const path = await bandFlag($)
  await $.fs.write(path, mode === 'on' ? '' : mode).then(
    () => {
      state.mode = mode
      void $.ui.invalidate('ui.render')
    },
    () => void Promise.resolve().then(() => $.ui.toast(`SDLC band: could not write ${path}`)).catch(() => undefined),
  )
}

async function batchRoots($: Engine, root: string): Promise<string[]> {
  const listing = await $.process.run(['git', '-C', root, 'worktree', 'list', '--porcelain']).catch(() => null)
  if (listing === null || listing.exitCode !== 0) return []
  const paths = worktreeRoots(listing.stdout, root)
  const runs = await Promise.all(paths.map((path) => readRun($, path)))
  return paths.filter((_, i) => {
    const run = runs[i]
    return typeof run === 'object' && run !== null && !run.stale
  })
}

async function latestBatch($: Engine, root: string): Promise<BatchSummary | null> {
  const dir = batchDir(root)
  const entries = await $.fs.list(dir).catch(() => [])
  const texts = await Promise.all(entries.filter((e) => e.kind === 'dir').map((e) => readOrNull(`${dir}/${e.name}/summary.json`, $)))
  const summaries = texts.flatMap((t) => {
    const s = t === null ? null : parseBatchSummary(t)
    return s === null ? [] : [s]
  })
  return summaries.reduce<BatchSummary | null>((best, s) => (best === null || s.completedAt > best.completedAt ? s : best), null)
}

async function transcriptTail($: Engine, sessionTranscript: string, sessionId: string, agentId: string, bytes = TAIL_BYTES): Promise<string> {
  const argv = tailArgv(sessionTranscript, sessionId, agentId, bytes)
  if (argv.length === 0) return ''
  const tail = await $.process.run(argv).catch(() => null)
  return tail === null || tail.exitCode !== 0 ? '' : tail.stdout
}

async function readDeliverable($: Engine, root: string, slug: string, key: string): Promise<string | null> {
  const dir = plansDir(root, slug)
  if (dir === null) return null
  const entries = await $.fs.list(dir).catch(() => [])
  const name = deliverable(entries.map((e) => e.name), key)
  return name === null ? null : `${dir}/${name}`
}

type OpenPhase = { root: string; slug: string; row: PhaseRow }

const PANE = 'sdlc-phase'
const STARTING_TTL_MS = 6 * 60 * 60 * 1000
const BATCH_PANE = 'sdlc-batch'
const TICK_MS = 2000
const IDLE_DISCOVERY_EVERY = 5

const state = {
  root: '',
  sessionId: '',
  transcript: '',
  view: null as View | null,
  drawn: '',
  snapshots: new Map<string, Snapshot>(),
  ticking: false,
  inFlight: null as Promise<void> | null,
  again: false,
  openPhase: null as OpenPhase | null,
  batchTasks: [] as Task[],
  mode: null as BandMode | null,
  draft: '',
  draftRows: 1,
  composer: 'start' as Composer,
  starting: null as { task: string; at: number } | null,
  ticks: 0,
  batchRoots: [] as string[],
  latestBatch: null as BatchSummary | null,
}

async function storedString($: Engine, key: string): Promise<string | undefined> {
  const value = await $.store.get(key).catch(() => undefined)
  return typeof value === 'string' ? value : undefined
}

// shortcut: a task whose run file is read mid-write drops out of the batch for one tick; keep its last row if that flicker shows.
async function readTask($: Engine, plugin: string, root: string): Promise<Task | null> {
  const run = await readRun($, root)
  if (run === null || run === 'absent') return null
  return toTask(root, run, await readUsage($, plugin, root, run.slug))
}

// Resolves null when nothing can be said yet (state file read mid-write): the last view stays.
// shortcut: usage-report.sh runs once per run on every tick, and with no run the `git worktree list` spawn and the scan of every batch summary.json run on every 5th tick only (a new batch shows up to ~10 s late); re-run usage-report.sh only when updated_at or _usage.jsonl changes, and move discovery onto SubagentStart/turn.complete, if the tick gets slow.
async function computeView($: Engine): Promise<View | null> {
  const root = state.root || (state.root = await $.session.cwd())
  const plugin = await pluginRoot($)
  const run = await readRun($, root)
  if (run === null) return null
  if (run !== 'absent') {
    state.starting = null
    const task = toTask(root, run, await readUsage($, plugin, root, run.slug))
    if (run.slug !== '' && run.slug !== (await storedString($, 'lastSlug'))) await $.store.set('lastSlug', run.slug).catch(() => undefined)
    if (isActive(task)) {
      // A re-run under a dismissed slug gets its own done row.
      if (run.slug !== '' && run.slug === (await storedString($, 'dismissed'))) await $.store.set('dismissed', '').catch(() => undefined)
      return { kind: 'running', task }
    }
    return { kind: 'idle', missing: await missingDeps($), resume: task }
  }

  const discover = state.view?.kind === 'batch' || state.ticks % IDLE_DISCOVERY_EVERY === 0
  if (discover) state.batchRoots = await batchRoots($, root)
  const tasks = (await Promise.all(state.batchRoots.map((r) => readTask($, plugin, r)))).filter((t): t is Task => t !== null)
  if (tasks.length > 0) {
    // A batch is the next run: the last single run's done row is over.
    const lastSlug = await storedString($, 'lastSlug')
    if (lastSlug !== undefined && lastSlug !== (await storedString($, 'dismissed'))) await $.store.set('dismissed', lastSlug).catch(() => undefined)
    return { kind: 'batch', tasks }
  }

  const lastSlug = await storedString($, 'lastSlug')
  if (lastSlug !== undefined && lastSlug !== (await storedString($, 'dismissed'))) {
    const finished = await readFinished($, root, lastSlug)
    if (finished !== null)
      return { kind: 'finished', root, slug: lastSlug, costUsd: finished.totalCostUsd, prUrl: finished.prUrl, abortedAt: finished.abortedAt, rows: finished.rows }
  }

  if (discover) state.latestBatch = await latestBatch($, root)
  const summary = state.latestBatch
  if (summary !== null && summary.id !== (await storedString($, 'dismissedBatch'))) return { kind: 'batchDone', summary }

  return { kind: 'idle', missing: await missingDeps($), resume: null }
}

// A batch task's run file goes when its pipeline ends; its worktree telemetry then says how it ended.
// shortcut: a gone task without telemetry is re-read every tick for as long as the session lives; drop it after a few tries if that adds up.
async function endedBatchTasks($: Engine, next: View): Promise<Snapshot[]> {
  const live = next.kind === 'batch' ? next.tasks : []
  const gone = state.batchTasks.filter((t) => !live.some((l) => l.slug === t.slug))
  const ends = await Promise.all(gone.map((t) => readFinished($, t.root, t.slug)))
  state.batchTasks = [...live, ...gone.filter((_, i) => ends[i] === null)]
  return gone.flatMap((t, i) => {
    const end = ends[i]
    return end ? [{ slug: t.slug, rows: [], waiting: null, finished: end.abortedAt === null, prUrl: end.prUrl }] : []
  })
}

async function recompute($: Engine): Promise<void> {
  const mode = await bandMode($)
  if (mode !== state.mode) {
    if (mode === 'off' && state.mode !== null) void Promise.resolve().then(() => $.ui.toast('SDLC band hidden — /sdlc:band on to show')).catch(() => undefined)
    state.mode = mode
    $.ui.invalidate('ui.render')
  }
  if (mode === 'off') {
    // Re-shown, the band starts from a first sighting: nothing that changed while hidden toasts.
    state.snapshots.clear()
    state.batchTasks = []
    return
  }
  const next = await computeView($).catch(() => null)
  if (next === null) return
  for (const snap of [...snapshots(next), ...(await endedBatchTasks($, next))]) {
    // toast is typed void; a throw or a rejected promise from the host must not stop the snapshots being kept.
    for (const line of toasts(state.snapshots.get(snap.slug) ?? null, snap)) void Promise.resolve().then(() => $.ui.toast(line)).catch(() => undefined)
    state.snapshots.set(snap.slug, snap)
  }
  state.view = next
  const drawn = JSON.stringify(next)
  // A running phase's steps live in its transcript, not in the view: an open pane on it redraws every tick.
  const live = state.openPhase !== null && currentRow(state.openPhase)?.status === 'running' && (await phasePaneShown($))
  if (drawn !== state.drawn || live) {
    state.drawn = drawn
    $.ui.invalidate('ui.render')
  }
}

// Calls that arrive during a recompute run it once more afterwards instead of overlapping it.
function refresh($: Engine): Promise<void> {
  if (state.inFlight !== null) {
    state.again = true
    return state.inFlight
  }
  state.inFlight = (async () => {
    do {
      state.again = false
      await recompute($).catch(() => undefined)
    } while (state.again)
  })().finally(() => {
    state.inFlight = null
  })
  return state.inFlight
}

function startTicking($: Engine): void {
  if (state.ticking) return
  state.ticking = true
  $.clock.every(TICK_MS, () => {
    state.ticks++
    return refresh($)
  })
}

function runCommand($: Engine, command: string, args = ''): Promise<unknown> {
  return $.command.run({ command, args }).catch(() => undefined)
}

function markStarting($: Engine, task: string): void {
  state.starting = { task, at: Date.now() }
  void $.ui.invalidate('ui.render')
}

function clearStarting($: Engine): Promise<void> {
  state.starting = null
  return Promise.resolve($.ui.invalidate('ui.render')).then(() => undefined, () => undefined)
}

function openPhase($: Engine, t: Task, row: PhaseRow): Promise<unknown> {
  state.openPhase = { root: t.root, slug: t.slug, row }
  return $.ui
    .open({ id: PANE, title: `SDLC · ${row.label}`, focus: true, closeOnEscape: true })
    .then(() => $.ui.invalidate('ui.render'))
    .catch(() => undefined)
}

// A running phase opens its subagent's live transcript in the main view; any other phase, or a view the host refuses, the phase pane.
async function pressPhase($: Engine, t: Task, row: PhaseRow): Promise<unknown> {
  if (row.status === 'running' && row.agentId !== null) {
    const shown = await $.ui.view({ agentId: row.agentId }).catch(() => ({ deny: 'failed' }))
    if (shown.deny === undefined) return
  }
  return openPhase($, t, row)
}

async function phasePaneShown($: Engine): Promise<boolean> {
  const panes = await $.ui.panes().catch(() => [])
  return panes.some((p) => p.id === PANE && p.isShown)
}

function openBatch($: Engine): Promise<unknown> {
  return $.ui.open({ id: BATCH_PANE, title: 'SDLC batch', focus: true, closeOnEscape: true }).catch(() => undefined)
}

async function dismiss($: Engine, key: 'dismissed' | 'dismissedBatch', value: string): Promise<void> {
  await $.store.set(key, value).catch(() => undefined)
  await refresh($)
}

// The row as the latest view has it; null once the view no longer holds that task (its run ended).
function currentRow(open: OpenPhase): PhaseRow | null {
  const task = state.view === null ? undefined : viewTasks(state.view).find((t) => t.root === open.root && t.slug === open.slug)
  return task === undefined ? null : (task.rows.find((r) => r.key === open.row.key) ?? open.row)
}

// Batch phase agents are nested (session → task agent → phase agent), yet their transcripts sit flat in the main session's subagents dir.
async function liveSteps($: Engine, agentId: string | null): Promise<string[]> {
  if (agentId === null) return []
  const transcript = state.transcript || (await $.session.info().then((i) => i.transcriptPath).catch(() => ''))
  if (transcript === '') return []
  const sessionId = state.sessionId || (transcript.split('/').pop() ?? '').replace(/\.jsonl$/, '')
  return transcriptSteps(await transcriptTail($, transcript, sessionId, agentId))
}

const span = (from: string | null, to: number | null): string =>
  from === null || to === null || Number.isNaN(to - Date.parse(from)) ? '—' : duration(to - Date.parse(from))

// shortcut: the pane leaves out the phase summary and the model name the spec asks for; read them from the deliverable and the usage dispatch once wanted.
async function phaseBody($: Engine, ui: Kit, open: OpenPhase) {
  const { Box, Text, Button } = ui
  const row = currentRow(open)
  if (row === null) return <Text dimColor>run ended</Text>
  if (row.status === 'pending') return <Text dimColor>not started</Text>

  if (row.status === 'running') {
    const now = await $.clock.now().catch(() => Date.now())
    const cost = row.costUsd === null ? '' : ` · ${usd(row.costUsd)}`
    const steps = await liveSteps($, row.agentId)
    return (
      <Box flexDirection="column">
        <Text bold>{`${row.agentType ?? 'agent'} · running · ${span(row.startedAt, now)}${cost}`}</Text>
        {steps.length === 0 ? <Text dimColor>no steps yet</Text> : steps.map((s) => <Text>{s}</Text>)}
      </Box>
    )
  }

  const ended = row.completedAt === null ? null : Date.parse(row.completedAt)
  const path = await readDeliverable($, open.root, open.slug, row.key)
  return (
    <Box flexDirection="column">
      <Text bold>{`${row.status} · ${span(row.startedAt, ended)} · ${usd(row.costUsd)}`}</Text>
      {path !== null && (
        <Box flexDirection="row" gap={2}>
          <Text>{path.slice(open.root.length + 1)}</Text>
          <Button key="copy-path" plain label="Copy path" onPress={(press) => $.ui.copy({ text: path, surface: press.surface })} />
        </Box>
      )}
    </Box>
  )
}

function phaseButtons($: Engine, ui: Kit, t: Task) {
  const { Button } = ui
  return t.rows.map((r) => <Button key={`phase-${t.slug}-${r.key}`} plain label={markerText(r)} onPress={() => pressPhase($, t, r)} />)
}

function taskRow($: Engine, ui: Kit, t: Task, title: string) {
  const { Box, Text } = ui
  return (
    <Box key={`task-${t.slug}`} flexDirection="row" gap={1} flexWrap="wrap">
      <Text bold>{title}</Text>
      {phaseButtons($, ui, t)}
      <Text color={costColor(t)}>{costText(t)}</Text>
      {t.waiting !== null && <Text color="warning">{`⏸ ${t.waiting}`}</Text>}
    </Box>
  )
}

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    state.root = e.cwd
    void refresh($)
    startTicking($)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('classic.UserPromptSubmit', async ($, e, next) => {
    state.sessionId = e.session_id
    state.transcript = e.transcript_path
    const typed = /^\/sdlc:start\s+(?!--resume\b)(\S[\s\S]*)$/.exec(e.prompt.trim())
    if (typed !== null) markStarting($, typed[1] ?? '')
    return next(e)
  }).catch(($, e, next) => next(e))

  on('classic.SubagentStart', async ($, e, next) => {
    if (state.sessionId === '') {
      state.sessionId = e.session_id
      state.transcript = e.transcript_path
    }
    void refresh($)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('classic.SubagentStop', async ($, e, next) => {
    void refresh($)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('classic.PostToolUse', async ($, e, next) => {
    if (e.tool_name === 'Agent') void refresh($)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    // An interrupted start never writes its run file, so only an aborted turn can retire the starting row.
    if (e.isAborted && state.starting !== null) await clearStarting($)
    void refresh($)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    if (state.mode === null) state.mode = await bandMode($)
    if (state.mode === 'off') return next(e)
    // Other mods share this slot: draw theirs below ours. next(e) rejects only when nothing answers beneath.
    const below = await next(e).catch(() => undefined)
    // next(e) has run: a late throw returns what it drew instead of letting the handler's catch draw it a second time.
    // With nothing drawn beneath there is nothing to repeat, so the error goes on to that catch.
    try {
      startTicking($)
      // shortcut: the first frame of a session waits for one full compute; draw IDLE first and refresh in the background if that delay shows.
      if (state.view === null) await refresh($)
      const cached = state.view ?? IDLE
      // Between two phases nothing is dispatched, yet the orchestrator is still working on the run: not a Resume.
      const view: View =
        cached.kind === 'idle' && cached.resume !== null && !cached.resume.stale && e.props.isWorking ? { kind: 'running', task: cached.resume } : cached

      const ui = $.ui.resolve(e)
      const { Box, Text, Button, Input } = ui

      const closeRow = (label: string, onPress: () => Promise<void>, phases?: Task) => (
        <Box flexDirection="row" gap={2}>
          <Text>{label}</Text>
          {phases !== undefined && phaseButtons($, ui, phases)}
          <Button key="dismiss" plain label="×" onPress={onPress} />
        </Box>
      )

      const starting = state.starting !== null && Date.now() - state.starting.at < STARTING_TTL_MS
      let mine
      if (view.kind === 'running') {
        const t = view.task
        mine = taskRow($, ui, t, `SDLC · ${t.slug} · ${t.branch}`)
      } else if (view.kind === 'batch') {
        const more = moreText(view.tasks)
        mine = (
          <Box flexDirection="column">
            <Text bold>{batchHeader(view.tasks)}</Text>
            {view.tasks.slice(0, MAX_BATCH_ROWS).map((t) => taskRow($, ui, t, t.slug))}
            {more !== null && <Button key="more" plain label={more} onPress={() => openBatch($)} />}
          </Box>
        )
      } else if (view.kind === 'batchDone') {
        mine = closeRow(batchDoneText(view.summary), () => dismiss($, 'dismissedBatch', view.summary.id))
      } else if (view.kind === 'finished') {
        mine = closeRow(finishedText(view.slug, view.costUsd, view.prUrl, view.abortedAt), () => dismiss($, 'dismissed', view.slug), viewTasks(view)[0])
      } else if (starting && state.starting !== null) {
        mine = closeRow(startingText(state.starting.task, e.props.isWorking), () => clearStarting($))
      } else {
        const columns = e.props.bodyColumns
        const mode = COMPOSER[state.composer]
        const type = (text: string) => {
          state.draft = text
          const rows = composerRows(text, columns)
          if (rows !== state.draftRows) {
            state.draftRows = rows
            void $.ui.invalidate('ui.render')
          }
        }
        const submit = async (text: string) => {
          const composer = state.composer
          const args = composer === 'batch' ? batchArgs(text) : text.trim()
          state.draft = ''
          state.draftRows = 1
          if (args === '') return void $.ui.invalidate('ui.render')
          if (composer === 'start') markStarting($, args)
          else void $.ui.invalidate('ui.render')
          await runCommand($, COMPOSER[composer].command, args)
        }
        const pick = (composer: Composer) => {
          state.composer = composer
          return $.ui.invalidate('ui.render')
        }
        mine = (
          <Box flexDirection="column">
            <Box flexDirection="row" alignItems="center" gap={2}>
              <Text bold>SDLC</Text>
              {(Object.keys(COMPOSER) as Composer[]).map((c) => (
                <Button key={`mode-${c}`} plain={c === state.composer ? undefined : true} label={COMPOSER[c].label} onPress={() => pick(c)} />
              ))}
              {view.missing && <Button key="doctor" plain label="⚠ missing dependencies" onPress={() => runCommand($, 'sdlc:doctor')} />}
            </Box>
            <Input
              key="task"
              label={mode.label}
              placeholder={mode.placeholder}
              rows={state.draftRows}
              value={state.draft}
              onInput={type}
              onSubmit={submit}
            />
            {view.resume !== null && (
              <Button key="resume" plain label={resumeText(view.resume)} onPress={() => runCommand($, 'sdlc:start', '--resume')} />
            )}
          </Box>
        )
      }

      const back = e.props.view?.agentId !== undefined && <Button key="main" plain label="← main" onPress={() => $.ui.view({})} />
      mine =
        state.mode === 'min' ? (
          <Box flexDirection="row" gap={1}>
            <Text bold>{collapsedText(view, starting, e.props.isWorking)}</Text>
            <Button key="expand" plain label="[+]" onPress={() => setMode($, 'on')} />
            {back}
          </Box>
        ) : (
          <Box flexDirection="row" gap={2} alignItems="flex-start">
            {mine}
            <Button key="collapse" plain label="[–]" onPress={() => setMode($, 'min')} />
            {back}
          </Box>
        )

      return below ? (
        <Box flexDirection="column">
          {mine}
          {below}
        </Box>
      ) : (
        mine
      )
    } catch (error) {
      if (below === undefined) throw error
      return below
    }
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Text } = ui
    return state.openPhase === null ? <Text dimColor>Pick a phase in the SDLC band.</Text> : phaseBody($, ui, state.openPhase)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: BATCH_PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Box, Text } = ui
    const tasks = state.view?.kind === 'batch' ? state.view.tasks : []
    if (tasks.length === 0) return <Text dimColor>No batch running.</Text>
    return (
      <Box flexDirection="column">
        <Text bold>{batchHeader(tasks)}</Text>
        {tasks.map((t) => taskRow($, ui, t, t.slug))}
      </Box>
    )
  }).catch(($, e, next) => next(e))
}
