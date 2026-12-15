# sdlc

The orchestration layer for the SDLC marketplace. It owns the pipeline; framework plugins
register themselves against it via `stack.md` profiles and never modify it.

- **`pipeline-orchestrator`** skill — the single, never-modified pipeline runner.
- **5 pipeline agents**, cost-tiered (Opus on critical reasoning, Sonnet on execution, Haiku on
  structured output), plus **`product-researcher`** for `/sdlc:discover`.
- **`/sdlc:start`**, **`/sdlc:discover`**, **`/sdlc:doctor`**, **`/sdlc:status`**, **`/sdlc:band`**, **`/sdlc:batch`**, **`/sdlc:list-stacks`**,
  **`/sdlc:security-init`** — the command surface.
- **vanilla `stack.md`** — the `priority: 0` fallback profile that matches when no framework
  profile does.

## What gets installed

```
sdlc/
├── stack.md                                  # vanilla profile
├── security-patterns.yaml                    # 6 core_ stack-agnostic rules
├── commands/                                 # start, discover, doctor, batch, status, band, list-stacks, security-init
├── skills/
│   ├── pipeline-orchestrator/SKILL.md        # the orchestrator (core: fast path, dispatch, gates)
│   │   └── references/                       # read on demand: fallback-steps, resume, parallel-aspects, telemetry
│   ├── architect-conventions/SKILL.md        # shared architect contract
│   └── batch-pipeline/SKILL.md               # parallel worktree runs
├── workflows/                                # default, bugfix, hotfix, refactor, docs-only
├── references/                               # pricing.json, task-type-patterns.json, GIT-FLOW.md
├── scripts/                                  # detect-stack.sh, usage-report.sh, detect-git-flow.sh
├── band/                                     # the band mod (TypeScript; needs Claude Code 2.1.290+)
├── evals/                                    # 5 behavioural eval cases
├── hooks/                                    # see below
└── agents/
    ├── business-analyst.md       (opus,   maxTurns 80, read-only + Skill)
    ├── developer.md              (sonnet, maxTurns 120, vanilla implementer)
    ├── qa-engineer.md            (sonnet, maxTurns 60, hard 3-attempt cap)
    ├── security-analyst.md       (opus,   maxTurns 80, report-only — no Edit)
    ├── product-researcher.md     (opus,   maxTurns 60, /sdlc:discover desk research — no Edit, no Bash)
    └── document-writer.md        (haiku,  maxTurns 30, structured PR output)
```

## Hooks

| Hook | Event | Purpose |
|---|---|---|
| `enforce-agent-model.sh` | `PreToolUse` / `Agent` | rewrites the dispatch model to the agent's declared tier |
| `dispatch-log.sh` | `PreToolUse` / `Agent`, `SubagentStart` | records each dispatch and its assigned `agent_id` |
| `subagent-usage.sh` | `SubagentStop` | meters the finished subagent's transcript and prices it |
| `pre-commit-guard.sh` | `PreToolUse` / `Bash` | denies `--no-verify` and staged secrets during a run |
| `config-protection.sh` | `PreToolUse` / `Edit\|Write` | shared by stack plugins; denies mid-run tooling-config edits |
| `post-implement-check.sh` | `SubagentStop` | shared by stack plugins; runs their typecheck once per architect |
| `session-start-stack-cache.sh` | `SessionStart` | precomputes stack detection into `${CLAUDE_PLUGIN_DATA}/stack-cache/` |

Every one of them is a no-op outside a pipeline run, and every one fails open.

## How it works

1. User runs `/sdlc:start "Add subscription billing"`.
2. The slash command invokes the `pipeline-orchestrator` skill.
3. The orchestrator resolves the stack profile per aspect (cache first, full scan otherwise),
   detects the git branching model, classifies the task type and proposes a branch.
4. It resolves a workflow recipe into a list of **groups** — a group is one pipeline step, and
   its members are dispatched concurrently.
5. Each dispatch returns a **compact summary** (≤2–3K tokens); detailed output goes to
   `docs/plans/{slug}/0X-<phase>.md`.
6. Development runs two passes around a human approval gate: Opus plans, Sonnet implements.
7. `post_pipeline_checks` from the active profile run at the end.
8. `_telemetry.json` is written with **measured** per-dispatch tokens and cost, then the run
   state file is deleted.

Everything runs synchronously in the current session — there is no detached execution. The
`documentation` phase opens the PR via `gh pr create`.

`/sdlc:discover "<idea>"` is the step before the pipeline for a new service: one intake round,
then the `product-researcher` agent does desk research and writes a source-labelled decision
document to `docs/discovery/{slug}/discovery.md` (verdict `build`, `validate-first` or `drop`).
It writes no code and no pipeline state. Typed only.

## Band

A mod that keeps the pipeline visible above the prompt, in the terminal and the desktop app. It needs Claude Code 2.1.290 or later and starts by itself when the plugin is installed. It is registered from its own `hooks/band.json`, separate from `hooks/hooks.json`, so a client that does not know mods should lose only the band; this has not been verified on an older client yet. The band only reads files the pipeline already writes (`.claude/.sdlc-run-active.json`, `docs/plans/{slug}/_usage.jsonl`, `_telemetry.json`) and never blocks or alters a tool call; any error in the mod makes the band draw less, nothing more.

**What it shows**

- **No run:** one task field under three mode buttons, `▶ Start`, `⚡ Batch` and `💡 Discover`. The mode sets what Enter runs: `/sdlc:start <task>`, `/sdlc:batch` with one quoted task per line, or `/sdlc:discover <idea>`. The field starts one line tall and grows with its text, wrapped lines counted, up to six lines; past that it scrolls. A new line is typed as in the prompt box. Doctor is not a button; `[⚠ missing dependencies]` appears, and runs `/sdlc:doctor`, only when the preflight cache reports a missing dependency. A resumable run adds a `Resume` row with its slug, progress and cost; a run with no update for 6 hours is marked stale.
- **Starting:** from the moment you send a task, by the `Start` field or by typing `/sdlc:start <task>`, until the run file exists (the orchestrator writes it right after the branch gate), the band shows `SDLC · starting "<task>"` with `▶ preparing the run` while the session works or `⏸ reply in chat` while it waits for you. `×` hides it, and so does interrupting the turn before the run file exists.
- **A run in progress:** task slug, branch, every resolved phase with a marker — `·` pending, `▶` running, `⏸` waiting for you, `✓` completed, `✗` failed, `–` skipped — and the cost so far against the cap. The cost turns to a warning colour at 80 % of the cap and to an error colour above it.
- **Waiting for you:** the phase shows `⏸` with the reason (brief interview, plan approval, cost cap) and a toast fires once. Phase completions, failures and the finished run (with the PR URL) toast once each.
- **A finished run:** `✓ done · PR` row that stays until the next run starts or you dismiss it with `×`.
- **A batch:** a header `SDLC batch · {n} tasks · ${total}`, one row per task (up to 4, then `+N more`, which opens a pane listing all of them).

**Running phase: its subagent.** Click the running phase (`▶Dev/backend`) and the main view switches to the live transcript of the subagent working on it. While a subagent is in view the band shows `← main`, which switches back. A host that refuses the switch (a batch task's nested agent, for one) opens the phase pane instead.

**Phase pane.** Click any other phase for a pane titled `SDLC · <phase>`; Esc closes it. For a running phase whose subagent cannot be shown it shows the agent type, elapsed time, cost so far and the agent's latest steps, one line per tool call, refreshed while the pane is open. For a finished phase it shows status, cost, duration and the path of its `docs/plans/{slug}/0X-*.md` deliverable.

**Collapse or hide it.** `[–]` at the end of the band, or `/sdlc:band min`, collapses it to one line: `SDLC ▶ 2/5 $0.62` while a run works, `SDLC ⏸ reply in chat` when it waits for you, `SDLC ✓ done` when it ends, `SDLC ▸` with no run. `[+]` or `/sdlc:band on` shows it in full again. `/sdlc:band off` hides it and a toast says how to bring it back. The mode is kept in `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band` (`min`, `off`, or absent), so it holds across sessions. While hidden, the band reads only that flag on each tick: no git, no usage report, no toasts.

**Where it does not run.** Mods do not load in the VS Code chat panel, in cloud sessions or under `claude -p`. There, `/sdlc:status` prints the same snapshot as text: task, branch, one line per phase with the same markers, and the cost so far. It works anywhere, with or without the band.

**Limits.** The live view of tasks inside a `/sdlc:batch` run is inferred from the on-disk layout of their worktrees and has not yet been confirmed on a real batch run.

## `/sdlc:start` flags

| Flag | Effect |
|---|---|
| `--resume` | continue a crashed or compacted run at the phase it reached |
| `--stack=NAME` | force a stack profile instead of auto-detecting |
| `--type=NAME` | force the task type instead of classifying it |
| `--workflow=NAME` | force a workflow recipe |
| `--redetect-stack` | ignore the session stack cache |
| `--redetect-git-flow` | ignore the cached branching-model detection |
| `--force-preflight` | re-run the dependency preflight instead of using its cache |

## Cost discipline

| Mechanism | Where |
|---|---|
| Model tiering + `effort` | `agents/*.md` frontmatter |
| Two-tier development phase | `model_plan:` (Opus plans) vs `model:` (Sonnet implements) |
| Turn ceilings | `maxTurns:` per agent — a stuck agent costs a bounded amount |
| QA iteration cap | `agents/qa-engineer.md`, max 3 attempts |
| Compact handoffs | phase prompts in `pipeline-orchestrator/SKILL.md` |
| Skip-rules | `SKILL.md` Step 0c — four rules, each with its own trigger |
| Workflow cost caps | `caps.max_total_cost_usd` in a recipe |
| Tool restrictions | per-agent `tools:` allowlist |

Cost per run is **measured, not assumed** — see
[Measured Telemetry](../../README.md#measured-telemetry). Read your own
`docs/cost-baseline.md` rather than any figure quoted in documentation; prices come from
[`references/pricing.json`](references/pricing.json).

## External dependencies

`runtime-dependencies.json` declares external plugins (`obra/superpowers` and others) with a
per-plugin policy. All current entries are `policy: warn`: when one is missing the pipeline
still runs, with reduced rigor in the phases that would have used it, and the orchestrator sets
a `{plugin}_unavailable` flag the phase prompts read. The preflight runs once per session and
caches its result to `${CLAUDE_PLUGIN_DATA}/deps-preflight.json`; `--force-preflight` re-runs it.
