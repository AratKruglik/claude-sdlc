import type { EngineInterface, Register } from 'claude-code'

import type { PhaseRow } from './model'
import { bandHidden, batchRoots, latestBatch, missingDeps, pluginRoot, readFinished, readRun, readUsage } from './sources'
import { toasts, type Snapshot } from './transitions'
import {
  IDLE,
  MAX_BATCH_ROWS,
  batchDoneText,
  batchHeader,
  costColor,
  costText,
  finishedText,
  isActive,
  markerText,
  moreText,
  resumeText,
  snapshots,
  toTask,
  type Task,
  type View,
} from './view'

type Engine = EngineInterface

const PANE = 'sdlc-phase'
const TICK_MS = 2000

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
  openPhase: null as { root: string; key: string } | null,
  batchTasks: [] as Task[],
}

async function storedString($: Engine, key: string): Promise<string | undefined> {
  const value = await $.store.get(key).catch(() => undefined)
  return typeof value === 'string' ? value : undefined
}

async function readTask($: Engine, plugin: string, root: string): Promise<Task | null> {
  const run = await readRun($, root)
  if (run === null || run === 'absent') return null
  return toTask(root, run, await readUsage($, plugin, root, run.slug))
}

// Resolves null when nothing can be said yet (state file read mid-write): the last view stays.
// shortcut: usage-report.sh runs once per run on every tick; re-run it only when updated_at or _usage.jsonl changes if the tick gets slow.
async function computeView($: Engine): Promise<View | null> {
  const root = state.root || (state.root = await $.session.cwd())
  const plugin = await pluginRoot($)
  const run = await readRun($, root)
  if (run === null) return null
  if (run !== 'absent') {
    const task = toTask(root, run, await readUsage($, plugin, root, run.slug))
    if (run.slug !== '' && run.slug !== (await storedString($, 'lastSlug'))) await $.store.set('lastSlug', run.slug)
    if (isActive(task)) return { kind: 'running', task }
    return { kind: 'idle', missing: await missingDeps($), resume: task }
  }

  const roots = await batchRoots($, root)
  if (roots.length > 0) {
    // A batch is the next run: the last single run's done row is over.
    const lastSlug = await storedString($, 'lastSlug')
    if (lastSlug !== undefined && lastSlug !== (await storedString($, 'dismissed'))) await $.store.set('dismissed', lastSlug)
    const tasks = await Promise.all(roots.map((r) => readTask($, plugin, r)))
    return { kind: 'batch', tasks: tasks.filter((t): t is Task => t !== null) }
  }

  const lastSlug = await storedString($, 'lastSlug')
  if (lastSlug !== undefined && lastSlug !== (await storedString($, 'dismissed'))) {
    const finished = await readFinished($, root, lastSlug)
    if (finished !== null) return { kind: 'finished', slug: lastSlug, costUsd: finished.totalCostUsd, prUrl: finished.prUrl, abortedAt: finished.abortedAt }
  }

  const summary = await latestBatch($, root)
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
  const next = await computeView($).catch(() => null)
  if (next === null) return
  const quiet = await bandHidden($)
  for (const snap of [...snapshots(next), ...(await endedBatchTasks($, next))]) {
    if (!quiet) for (const line of toasts(state.snapshots.get(snap.slug) ?? null, snap)) $.ui.toast(line)
    state.snapshots.set(snap.slug, snap)
  }
  state.view = next
  const drawn = JSON.stringify(next)
  if (drawn !== state.drawn) {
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
  $.clock.every(TICK_MS, () => refresh($))
}

function runCommand($: Engine, command: string, args = ''): Promise<unknown> {
  return $.command.run({ command, args }).catch(() => undefined)
}

function openPhase($: Engine, root: string, row: PhaseRow): Promise<unknown> {
  state.openPhase = { root, key: row.key }
  return $.ui.open({ id: PANE, title: `SDLC · ${row.label}`, focus: true, closeOnEscape: true }).catch(() => undefined)
}

async function dismiss($: Engine, key: 'dismissed' | 'dismissedBatch', value: string): Promise<void> {
  await $.store.set(key, value).catch(() => undefined)
  await refresh($)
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
    void refresh($)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await bandHidden($))) return next(e)
    // Other mods share this slot: draw theirs below ours. next(e) rejects only when nothing answers beneath.
    const below = await next(e).catch(() => undefined)
    startTicking($)
    if (state.view === null) await refresh($)
    const cached = state.view ?? IDLE
    // Between two phases nothing is dispatched, yet the orchestrator is still working on the run: not a Resume.
    const view: View =
      cached.kind === 'idle' && cached.resume !== null && !cached.resume.stale && e.props.isWorking ? { kind: 'running', task: cached.resume } : cached

    const { Box, Text, Button, Input } = $.ui.resolve(e)

    const phases = (t: Task) =>
      t.rows.map((r) => (
        <Button key={`phase-${t.slug}-${r.key}`} plain label={markerText(r)} onPress={() => openPhase($, t.root, r)} />
      ))

    const taskRow = (t: Task, title: string) => (
      <Box key={`task-${t.slug}`} flexDirection="row" gap={1} flexWrap="wrap">
        <Text bold>{title}</Text>
        {phases(t)}
        <Text color={costColor(t)}>{costText(t)}</Text>
        {t.waiting !== null && <Text color="warning">{`⏸ ${t.waiting}`}</Text>}
      </Box>
    )

    const closeRow = (label: string, onPress: () => Promise<void>) => (
      <Box flexDirection="row" gap={2}>
        <Text>{label}</Text>
        <Button key="dismiss" plain label="×" onPress={onPress} />
      </Box>
    )

    let mine
    if (view.kind === 'running') {
      const t = view.task
      mine = taskRow(t, `SDLC · ${t.slug} · ${t.branch}`)
    } else if (view.kind === 'batch') {
      const more = moreText(view.tasks)
      mine = (
        <Box flexDirection="column">
          <Text bold>{batchHeader(view.tasks)}</Text>
          {view.tasks.slice(0, MAX_BATCH_ROWS).map((t) => taskRow(t, t.slug))}
          {more !== null && <Text dimColor>{more}</Text>}
        </Box>
      )
    } else if (view.kind === 'batchDone') {
      mine = closeRow(batchDoneText(view.summary), () => dismiss($, 'dismissedBatch', view.summary.id))
    } else if (view.kind === 'finished') {
      mine = closeRow(finishedText(view.slug, view.costUsd, view.prUrl, view.abortedAt), () => dismiss($, 'dismissed', view.slug))
    } else {
      const start = async (text: string) => {
        const task = text.trim()
        if (task !== '') await runCommand($, 'sdlc:start', task)
      }
      mine = (
        <Box flexDirection="column">
          <Box flexDirection="row" alignItems="center" gap={2}>
            <Text bold>SDLC</Text>
            <Input key="start" label="▶ Start" placeholder="describe the task" onSubmit={start} />
            <Button key="batch" plain label="⚡ Batch" onPress={() => runCommand($, 'sdlc:batch')} />
            <Button key="discover" plain label="💡 Discover" onPress={() => runCommand($, 'sdlc:discover')} />
            {view.missing && <Button key="doctor" plain label="⚠ missing dependencies" onPress={() => runCommand($, 'sdlc:doctor')} />}
          </Box>
          {view.resume !== null && (
            <Button key="resume" plain label={resumeText(view.resume)} onPress={() => runCommand($, 'sdlc:start', '--resume')} />
          )}
        </Box>
      )
    }

    return below ? (
      <Box flexDirection="column">
        {mine}
        {below}
      </Box>
    ) : (
      mine
    )
  }).catch(($, e, next) => next(e))
}
