# Changelog

All notable changes to the SDLC marketplace are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/), versioning is [SemVer](https://semver.org/) per plugin.

## [3.0.5] — 2026-12-23 — marketplace v3.0.5 / sdlc v3.0.5

Startup notices from the plugins' hook files are fixed. Every plugin moves to 3.0.5 to keep one
version; no hook's behaviour changes.

| Plugin | From | To |
|---|---|---|
| every plugin | 3.0.4 | **3.0.5** |

### Fixed

- **`hooks.json: unknown key "_comment" ignored` at startup.** The 25 plugins whose
  `hooks/hooks.json` described its hooks under `_comment` now use the `description` key.

### Upgrade notes

- Update the plugins; nothing else to do.

## [3.0.4] — 2026-12-22 — marketplace v3.0.4 / sdlc v3.0.4

Documentation release: agent routing stays as it was in 3.0.3, now backed by a measured pilot.
Every plugin moves to 3.0.4 to keep one version; no plugin's behaviour changes.

| Plugin | From | To |
|---|---|---|
| every plugin | 3.0.3 | **3.0.4** |

### Documentation

- **Development architects stay on `sonnet` / `medium`.** `MODEL-ROUTING.md` §11 records a pilot
  of `laravel-architect` on Opus 5.6 at `low` effort: 18 runs over three small Laravel tasks.
  Both configurations passed every check; Opus cost twice as much ($1.16 against $0.57 per run)
  and took 29% longer. The tasks were too easy to separate the models, so an Opus advantage on
  harder work is not ruled out.

### Upgrade notes

- Nothing to do. Updating from 3.0.3 changes only version numbers.

## [3.0.3] — 2026-12-22 — marketplace v3.0.3 / sdlc v3.0.3

Tuning for the Opus 5.6 and Sonnet 5.6 generation. Every plugin moves to 3.0.3 to keep one
version; only `sdlc` and the six database stack plugins change.

| Plugin | From | To |
|---|---|---|
| every plugin | 3.0.2 | **3.0.3** |

### Changed

- **Database specialists run at `medium` effort instead of `low`**: `artisan-specialist`,
  `doctrine-specialist`, `efcore-specialist`, `django-migrations-specialist`,
  `alembic-specialist` and `flask-migrate-specialist`. On FrontierCode 2.0, a general coding
  benchmark, Sonnet 5.6 scores 46.6% at `medium` against 42.1% at `low`, for about 23% more per
  task. Not measured on this pipeline's own database phase.

### Fixed

- **`sdlc`: cost telemetry uses current model prices.** `pricing.json` tiers carry the rates of
  the models the aliases resolve to now, and older models with different rates have their own
  entries. Sonnet 4.6 was billed at $2/$10 instead of $3/$15.
- **Docs no longer say `effort` cannot vary per dispatch.** The `Agent` tool accepts it since
  Claude Code 2.1.292; the pipeline does not use it yet. The README cost model is recomputed: a
  medium run is about $4.60 cached.

### Upgrade notes

- Update the plugins; nothing else to do. The `sonnet` and `opus` aliases need Claude Code
  2.1.354 or later to resolve to the 5.6 models.

## [3.0.2] — 2026-12-19 — marketplace v3.0.2 / sdlc v3.0.2

The SDLC band catches up with the 3.0 passes. Every plugin moves to 3.0.2 to keep one version;
only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| every plugin | 3.0.1 | **3.0.2** |

### Fixed

- **`sdlc`: the band shows the 3.0 passes as their own rows.** `qa/acceptance`, `security/fix`
  and `qa/verify` were read as aspects of QA and Sec, so once one of them ended, the real QA or
  Sec row disappeared and its status with it. The band now keys passes as
  `finalize-telemetry.sh` does: `QA/acceptance` sits after development, `Sec/fix` after
  security, `QA/verify` after `Sec/fix`. A running acceptance pass shows as a row before the
  orchestrator writes its status key. The finished panel labels the post-check fix pass
  `Checks/fix`.

### Upgrade notes

- Update the plugins; nothing else to do.

## [3.0.1] — 2026-12-19 — marketplace v3.0.1 / sdlc v3.0.1

Version alignment only: every plugin in the marketplace now carries the marketplace version.
No behaviour changes.

| Plugin | From | To |
|---|---|---|
| `angular-plugin` | 2.1.2 | **3.0.1** |
| `apple-plugin` | 2.4.1 | **3.0.1** |
| `aspnet-core-plugin` | 2.2.1 | **3.0.1** |
| `csharp-foundation` | 2.1.2 | **3.0.1** |
| `dart-foundation` | 2.3.1 | **3.0.1** |
| `dart-plugin` | 2.3.1 | **3.0.1** |
| `django-plugin` | 2.2.1 | **3.0.1** |
| `fastapi-plugin` | 2.2.1 | **3.0.1** |
| `flask-plugin` | 2.2.1 | **3.0.1** |
| `flutter-plugin` | 2.3.1 | **3.0.1** |
| `go-foundation` | 2.6.1 | **3.0.1** |
| `inertia-react-plugin` | 2.1.3 | **3.0.1** |
| `inertia-vue-plugin` | 2.1.3 | **3.0.1** |
| `java-foundation` | 2.1.2 | **3.0.1** |
| `java-plugin` | 2.2.1 | **3.0.1** |
| `js-foundation` | 2.1.2 | **3.0.1** |
| `kotlin-plugin` | 2.3.1 | **3.0.1** |
| `laravel-go-plugin` | 2.6.1 | **3.0.1** |
| `laravel-plugin` | 2.1.3 | **3.0.1** |
| `laravel-rust-plugin` | 2.6.1 | **3.0.1** |
| `nestjs-plugin` | 2.1.2 | **3.0.1** |
| `nextjs-plugin` | 2.1.2 | **3.0.1** |
| `nodejs-plugin` | 2.2.1 | **3.0.1** |
| `php-foundation` | 2.1.3 | **3.0.1** |
| `python-foundation` | 2.1.2 | **3.0.1** |
| `python-plugin` | 2.1.2 | **3.0.1** |
| `react-native-plugin` | 2.1.2 | **3.0.1** |
| `react-plugin` | 2.1.2 | **3.0.1** |
| `rust-foundation` | 2.6.1 | **3.0.1** |
| `sdlc` | 3.0.0 | **3.0.1** |
| `spring-boot-plugin` | 2.2.1 | **3.0.1** |
| `swift-foundation` | 2.4.1 | **3.0.1** |
| `swift-plugin` | 2.4.1 | **3.0.1** |
| `symfony-plugin` | 2.1.2 | **3.0.1** |
| `vue-plugin` | 2.1.2 | **3.0.1** |

### Upgrade notes

- Nothing to do beyond updating the plugins; from now on all plugins share one version.

## [3.0.0] — 2026-12-19 — marketplace v3.0.0 / sdlc v3.0.0

Rules move out of prompts and into settings, hooks and checks. Unattended runs get deny rules
for what cannot be undone, acceptance tests written before the code, a post-pipeline step the
run cannot skip, and a doctor that audits the safety setup. Prompts across every plugin drop
their all-caps emphasis. Major because `/sdlc:security-init` now changes what your own sessions
may run, and the development phase gains a pass.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.12.1 | **3.0.0** |
| `angular-plugin` | 2.1.1 | 2.1.2 |
| `apple-plugin` | 2.4.0 | 2.4.1 |
| `aspnet-core-plugin` | 2.2.0 | 2.2.1 |
| `csharp-foundation` | 2.1.1 | 2.1.2 |
| `dart-foundation` | 2.3.0 | 2.3.1 |
| `dart-plugin` | 2.3.0 | 2.3.1 |
| `django-plugin` | 2.2.0 | 2.2.1 |
| `fastapi-plugin` | 2.2.0 | 2.2.1 |
| `flask-plugin` | 2.2.0 | 2.2.1 |
| `flutter-plugin` | 2.3.0 | 2.3.1 |
| `go-foundation` | 2.6.0 | 2.6.1 |
| `inertia-react-plugin` | 2.1.2 | 2.1.3 |
| `inertia-vue-plugin` | 2.1.2 | 2.1.3 |
| `java-foundation` | 2.1.1 | 2.1.2 |
| `java-plugin` | 2.2.0 | 2.2.1 |
| `js-foundation` | 2.1.1 | 2.1.2 |
| `kotlin-plugin` | 2.3.0 | 2.3.1 |
| `laravel-go-plugin` | 2.6.0 | 2.6.1 |
| `laravel-plugin` | 2.1.2 | 2.1.3 |
| `laravel-rust-plugin` | 2.6.0 | 2.6.1 |
| `nestjs-plugin` | 2.1.1 | 2.1.2 |
| `nextjs-plugin` | 2.1.1 | 2.1.2 |
| `nodejs-plugin` | 2.2.0 | 2.2.1 |
| `php-foundation` | 2.1.2 | 2.1.3 |
| `python-foundation` | 2.1.1 | 2.1.2 |
| `python-plugin` | 2.1.1 | 2.1.2 |
| `react-native-plugin` | 2.1.1 | 2.1.2 |
| `react-plugin` | 2.1.1 | 2.1.2 |
| `rust-foundation` | 2.6.0 | 2.6.1 |
| `spring-boot-plugin` | 2.2.0 | 2.2.1 |
| `swift-foundation` | 2.4.0 | 2.4.1 |
| `swift-plugin` | 2.4.0 | 2.4.1 |
| `symfony-plugin` | 2.1.1 | 2.1.2 |
| `vue-plugin` | 2.1.1 | 2.1.2 |

The other plugins change only in prompt wording (all-caps emphasis rewritten as plain
sentences), hence a patch each.

### Added

- **`sdlc`: deny rules for irreversible actions.** `/sdlc:security-init` adds to
  `.claude/settings.json` `permissions.deny`: reading `.env`, `.env.local`, `.env.*.local`,
  `.env.production`, `.env.development`, `.env.staging` (not `.env.example`); `git * --hard*`,
  `git checkout -- *`, `git checkout * -- *`, `git checkout .`, `git stash drop`, `git clean`,
  `git restore`; `git push` with `--force`, `-f` or a `+refspec`; `gh pr merge` and
  `gh api *merge*`. Existing rules are kept and never reordered; a pattern placed in
  `permissions.ask` or `permissions.allow` is an opt-out and is not added. Invalid JSON is left
  alone with a warning. The list lives in `references/deny-rules.json`.
- **`sdlc`: acceptance tests before code.** After the first approved plan, `qa-engineer` runs a
  `[pass:acceptance]` dispatch: one failing test per BA acceptance criterion, written from the
  user's side, reported in `03-qa-acceptance.md`. The implementation pass makes one honest attempt to
  get the tests in its aspect passing, may not edit them, and reports the rest as blockers for
  the QA phase, which keeps them and adds coverage. Criteria that need an aspect not planned yet
  are deferred to the QA phase. Skipped when no BA
  phase ran or the workflow has no `qa`. Covered by the handoff guard, telemetry
  (`qa/acceptance`) and resume.
- **`sdlc`: `/sdlc:check-init`.** Writes `.claude/sdlc-check.sh`, which runs every
  post-pipeline check of the active stacks (or the `sdlc.local.yaml` override), runs all of
  them even after a failure, lists the failures and exits 1. One script for pre-push, a
  required CI job and cloud sessions. Managed-file marker; a hand-written file is left alone.
- **`sdlc`: `post-check-guard.sh` (Stop).** When every phase step is done and
  `05-post-checks.md` is missing, it exits 2 so the orchestrator runs Step 4 before it may stop.
  Only when every step is completed, failed or skipped and no question is open (`awaiting`), so
  never at the branch or plan gates; once per stop.
- **`sdlc`: `/sdlc:doctor` Safety section.** Missing deny rules, allow rules that would let a
  force-push, hard reset or merge skip the auto-mode classifier (`Bash(git push *)`,
  `Bash(gh pr merge:*)`, …) in project, local and user settings, sandbox status, and whether
  the check script exists. JSON: `safety`.
- **`sdlc`: review templates.** `templates/REVIEW.md` (what counts as Important, evidence,
  known bug patterns, skips, a five-nit cap, a two-round limit) and `templates/CODEOWNERS`.
  The security-analyst applies a project-root `REVIEW.md` when present.

### Changed

- **All plugins: prompts without all-caps emphasis.** `MUST`, `NEVER`, `ALWAYS`, `NOT`,
  `Do NOT`, `ONLY`, `🚨`/`🛑` markers become plain sentences; the print-verbatim blocks, the
  stable-prefix rule and the QA attempt cap now say why they hold. SQL keywords, OpenSpec
  `SHALL/MUST`, the `MUST_FIX:` label and license text are untouched.
- **`sdlc`: run-scoped protection covers the run's own rules.** `config-protection.sh` now also
  denies agent edits to `.claude/settings*.json`, `.claude/hooks/`, `.claude/sdlc.local.yaml`
  and `.claude/sdlc-check.sh` during a run (not in `chore` runs; never outside a run).
- **`sdlc`: the PR description** records the accepted plan proposals, acceptance-test results,
  risk, a revert plan and that a human merges.
- **`sdlc`: Step 4** writes `05-post-checks.md` also when the check list is empty, and
  `run-plan.sh` applies the `sdlc.local.yaml` `post_pipeline_checks` override itself.
- **Marketplace: external plugins are pinned.** `superpowers` is pinned to `522986d`,
  `frontend-design` to `fa4eb54` (the commit `security-guidance` already used).

### Removed

- The empty `plugins/sdlc/hooks/_runner-lib.sh.new`.

### Upgrade notes

- **Re-run `/sdlc:security-init` in each project, and read what it adds first**
  (`/sdlc:security-init --dry-run`). Afterwards, your own sessions in that project, not just
  pipeline runs, can no longer read `.env`, discard uncommitted work, force-push or merge a PR
  through Claude. To keep one of them, move its exact pattern to `permissions.ask`; a re-run
  then skips it. A rule simply deleted from `deny` comes back on the next re-run.
- **The development phase has one more dispatch** when a BA phase ran: the acceptance pass
  (Sonnet). Expect slightly higher cost per feature run, and a QA-written test file before the
  implementation starts. Workflows without `qa` and runs that skip BA are unchanged.
- **A run now ends only after the post-pipeline step wrote `05-post-checks.md`.** Fork or
  project-local copies of the orchestrator that skip Step 4 will be sent back to it once.
- **Agent edits to `.claude/settings*.json`, `.claude/hooks/`, `.claude/sdlc.local.yaml` and
  `.claude/sdlc-check.sh` are denied during a run.** Change them yourself, or run the task as
  `chore`.
- Run `/sdlc:doctor` and act on its Safety section; run `/sdlc:check-init` and make
  `bash .claude/sdlc-check.sh` a required CI job.
- External plugins no longer track upstream HEAD; a pin moves in a reviewed marketplace release.

## [2.12.1] — 2026-12-16 — marketplace v2.12.1 / sdlc v2.12.1

The band composer spans the row. Only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.12.0 | 2.12.1 |

### Changed

- **`sdlc`: the band composer spans the row.** The field fills the band width, and a new `📎` button in the mode row moves the draft into the main prompt box as `/<command> <args>`, so images can be pasted there. It refuses with a toast if the main box already has text, and clears the band draft only when the move succeeds.

## [2.12.0] — 2026-12-16 — marketplace v2.12.0 / sdlc v2.12.0

Two commands run part of the pipeline on their own. Only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.11.0 | 2.12.0 |

### Added

- **`sdlc`: `/sdlc:plan "<feature>"`.** Documentation and a work plan without code: the business
  analyst writes the specification, then the stack's architect writes the implementation plan
  with its numbered proposals, per aspect, on its `model_plan:` tier. Same base prompts as
  `/sdlc:start`; no branch, no pipeline state, no approval gate, no PR. Typed only.
- **`sdlc`: `/sdlc:audit [path ...]`.** A security review only: the `security-analyst` reviews
  the current branch's changes against its base (committed, uncommitted and new files), or the
  given paths, and writes `docs/plans/audit-{scope}-{date}/04-security.md`. Report-only. Typed only.
- A contract test (`scripts/test-plan-audit-contract.sh`) pins both commands: typed-only,
  explicit model on every dispatch, the `[pass:plan]` marker, and no branch, commit or PR.

### Changed

- **`sdlc`: slash commands are skills.** Every file in `plugins/sdlc/commands/` moved to
  `plugins/sdlc/skills/<name>/SKILL.md`, following Claude Code, where `commands/` is the older
  format. Command names, arguments and who may invoke each one are unchanged; typed-only
  commands keep `disable-model-invocation: true`. The contract test fails if a `commands/`
  directory comes back.

### Upgrade notes

- Update the `sdlc` plugin. Every `/sdlc:` command keeps its name and arguments; only the files
  moved from `commands/` to `skills/`. A project-local copy or fork of a command file needs
  the same move.

## [2.11.0] — 2026-12-15 — marketplace v2.11.0 / sdlc v2.11.0

A run's progress moves from the band into a side panel. Only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.10.0 | 2.11.0 |

### Added

- **`sdlc`: the `SDLC run` panel.** A pane beside the transcript with the task, branch, cost,
  the reason a run waits for you, and one line per phase with its time and cost. The running
  phase shows its agent, its three latest steps and `◉ subagent`. A phase drills in to its
  details; `← run` goes back. Where the terminal docks panes a run opens the panel by itself,
  once; `– collapse` closes it until the next run, and `⇥ panel` in the band opens it again.
  Minimized to a desktop widget it is one glance line.
- **`sdlc`: `/sdlc:band panel on|off`.** `panel off` keeps the phases in the band, as before.

### Changed

- **`sdlc`: the band is one line during a run.** Slug, progress (`2/5 · ▶Dev/backend`), cost,
  the wait reason and `⇥ panel`, instead of a button per phase. A batch is one line too.
- **`sdlc`: one pane instead of two.** The phase pane and the batch pane are now views of the run
  panel (`sdlc-run`).

## [2.10.0] — 2026-12-15 — marketplace v2.10.0 / sdlc v2.10.0

The band takes Batch and Discover text, and follows a run into its subagents. Only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.9.0 | 2.10.0 |

### Added

- **`sdlc`: one task field with modes.** `▶ Start`, `⚡ Batch` and `💡 Discover` now switch the
  mode of one task field instead of drafting into the prompt box. Batch takes one task per line.
  The field grows with its text up to six lines.
- **`sdlc`: jump to the working subagent.** Clicking the running phase shows its subagent's live
  transcript in the main view; `← main` switches back. A refused switch opens the phase pane.

### Changed

- **`sdlc`: the run shows from the branch gate on.** The orchestrator writes
  `.claude/.sdlc-run-active.json` right after the branch gate, with `awaiting: "brief"` during
  the brief interview, instead of after it. The band and `/sdlc:status` show every phase and
  `⏸ brief interview — reply in chat` while you answer.

## [2.9.0] — 2026-12-15 — marketplace v2.9.0 / sdlc v2.9.0

The band can collapse to one line. Only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.8.3 | 2.9.0 |

### Added

- **`sdlc`: a collapsed band.** `[–]` at the end of the band, or `/sdlc:band min`, collapses
  it to one line that still says what matters: `SDLC ▶ 2/5 $0.62` while a run works,
  `SDLC ⏸ reply in chat` when it waits for you, `SDLC ✓ done` when it ends, `SDLC ▸` with no
  run. `[+]` or `/sdlc:band on` shows it in full. The mode is kept in the `.sdlc-band` flag
  file, so it holds across sessions.

### Changed

- **`sdlc`: hiding the band says how to bring it back.** Switching a shown band off, by
  `/sdlc:band off` or by editing the flag file, toasts `SDLC band hidden — /sdlc:band on to show`.

## [2.8.3] — 2026-12-15 — marketplace v2.8.3 / sdlc v2.8.3

Only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.8.2 | 2.8.3 |

### Fixed

- **`sdlc`: an interrupted `/sdlc:start` left the band on `SDLC · starting …`.** A start
  interrupted before the orchestrator writes its run file now returns the band to the launcher.

## [2.8.2] — 2026-12-15 — marketplace v2.8.2 / sdlc v2.8.2

The band follows a run from the moment you send it. Only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.8.1 | 2.8.2 |

### Fixed

- **`sdlc`: the band showed the idle launcher while a run was starting.** The orchestrator
  writes its run file only after the branch gate and the brief interview, so until then the
  band had nothing to show. It now shows `SDLC · starting "<task>"` from the moment the task is
  sent, by the `Start` field or a typed `/sdlc:start <task>`, with `▶ preparing the run` while
  the session works and `⏸ reply in chat` while it waits for you, until the run row takes over.
- **`sdlc`: the band's `Start` field kept the task after Enter.** It is empty when the
  launcher shows again.

## [2.8.1] — 2026-12-15 — marketplace v2.8.1 / sdlc v2.8.1

The band's `Batch` and `Discover` buttons now take your text. Only `sdlc` changes.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.8.0 | 2.8.1 |

### Fixed

- **`sdlc`: band `Batch` and `Discover` buttons ran their command with no text**, so they only
  printed the usage line. They now put `/sdlc:batch ` or `/sdlc:discover ` in the prompt box for
  you to finish with the tasks or the idea and send. Where there is no prompt box the command
  still runs bare and prints its usage.

## [2.8.0] — 2026-12-15 — marketplace v2.8.0 / sdlc v2.8.0

The pipeline becomes visible. `sdlc` ships a mod, the SDLC band: a row above the prompt that
shows the run, its phases and cost, tells you when it is waiting for you, and starts
`/sdlc:start`, `/sdlc:batch` and `/sdlc:discover` from buttons. `/sdlc:status` gives the same
snapshot as text. Only `sdlc` changes; every other plugin keeps its version.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.7.0 | 2.8.0 |

### Added

- **`sdlc`: the SDLC band mod (`plugins/sdlc/band/`).** A TypeScript mod registered from its own
  `hooks/band.json`, listed in the plugin's `hooks` next to `hooks/hooks.json`. Idle, it offers
  `Start` (inline task field), `Batch` and `Discover`; `[⚠ missing dependencies]` (running
  `/sdlc:doctor`) appears only when the preflight cache reports a missing dependency; a
  resumable run adds a `Resume` row. During a run it draws the task, branch, every resolved
  phase with a marker (`·` pending, `▶` running, `⏸` waiting, `✓` completed, `✗` failed, `–`
  skipped) and the cost against the cap (warning from 80 %, error above it). A `⏸` phase and a
  toast mark the moments the run waits for you; a finished run leaves a `✓ done · PR` row
  until dismissed with `×`. A `/sdlc:batch` run gets a header and one row per task (four, then
  `+N more`). Clicking a phase opens a pane with the running agent's latest steps, read from
  the tail of its transcript, or the status, cost and deliverable of a finished phase. The band
  only reads files the pipeline already writes, stacks with other mods in the same slot and
  swallows its own errors. Tests: `claude plugin test plugins/sdlc/band`, run by the new `mod`
  CI job.
- **`sdlc`: `/sdlc:status`.** A read-only snapshot of the active run — task, branch, one line
  per phase with the band's markers, and the cost so far (`scripts/run-status.sh`). It works
  on surfaces where the mod does not run.
- **`sdlc`: `/sdlc:band on|off`.** Writes or removes the hide flag
  `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band`.
- **CI: a `mod` job** installs Claude Code 2.1.346 (`MOD_CLAUDE_CODE_VERSION`, separate from the
  `CLAUDE_CODE_VERSION` pin used by the other jobs) and runs `claude plugin test
  plugins/sdlc/band` and `claude plugin validate plugins/sdlc`.

### Changed

- **`sdlc`: the orchestrator marks the cost-cap wait.** While it asks whether to continue past
  `max_total_cost_usd` it writes `"awaiting": "cost_cap"` into `.claude/.sdlc-run-active.json`
  and clears it once you answer, or when the run resumes. The field is additive: schema version
  and every existing reader are unchanged.

### Upgrade notes

- **The band needs Claude Code 2.1.290 or later.** It starts by itself after the plugin is
  installed or updated; there is nothing to configure. `/sdlc:band off` hides it.
- **Where there is no live band.** Mods do not run in the VS Code chat panel, in cloud sessions
  or under `claude -p`; use `/sdlc:status` there.
- **Older Claude Code.** The mod is registered from `hooks/band.json`, separate from
  `hooks/hooks.json`, so a client that does not know mods should lose only the band. This has
  not been verified on an older client yet. Manual check before relying on it: install the
  plugin on Claude Code 2.1.276 (the pin used by the other CI jobs), start a session and
  confirm the `hooks/hooks.json` hooks still fire. If the plugin does not load there, raise
  the minimum Claude Code version here and in the plugin README.
- **Known limit: batch live view.** Batch tasks are found from the on-disk layout of their
  worktrees and their phase transcripts are located by inference; this is to be confirmed on a
  real `/sdlc:batch` run.

## [2.7.0] — 2026-12-14 — marketplace v2.7.0 / sdlc v2.7.0

Two floors of planning. `/sdlc:discover` adds the one above the pipeline — should a new service
be built at all — and the development approval gate gets lighter: numbered proposals answered
in a few characters, with the business analyst labelling what was checked and what is assumed.
Only `sdlc` changes; every other plugin keeps its version.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.6.0 | 2.7.0 |

### Added

- **`sdlc`: `/sdlc:discover "<idea>"` — desk research before building a new service.** A
  typed-only command (`disable-model-invocation: true`) runs one intake round in the session —
  4-7 numbered assumptions about segment, today's workaround, success and constraints, answered
  like the plan gate (`approve`, `2b`, free text, `skip`) — then dispatches the new
  `product-researcher` agent (opus/high, 60 turns, no Edit or Bash). It writes
  `docs/discovery/{slug}/discovery.md`: real alternatives including "a spreadsheet" and "do
  nothing", a first segment, a value proposition, kill-level hypotheses with the cheapest test
  for each, and a verdict `build` / `validate-first` / `drop`, every claim labelled `[fact]`
  (link + access date), `[user]`, `[inference]` or `[hypothesis]`. `build` is allowed only when
  every kill-level hypothesis is tested and none was refuted; owner-run test results come back
  through an **update** run. Nothing in `/sdlc:start` changes, discovery writes no pipeline
  state and is not metered. A contract test (`scripts/test-discover-contract.sh`) pins the
  agent's tools and model and the command's typed-only flag and explicit `model: "opus"`
  dispatch. Earlier runs are found by their verbatim idea, so an update never starts a fresh
  paid run by mistake, and the previous document is snapshotted before each update.

### Changed

- **`sdlc`: the development approval gate takes proposal picks.** The planning pass now writes
  its choices as numbered proposals — statements, not questions, ordered by how much of the
  plan would change if rejected, at most 10 — with the rationale and lettered alternatives in
  a `## Proposals` section of `02-development-plan.md`; the chat shows one line per proposal.
  Besides `approve`, free text and `abort`, the gate accepts picks: `3b` accepts 1-2, switches
  3 to alternative b and lets the planner rewrite everything after it; `2a 5c` makes several.
  The orchestrator echoes how it read the reply and re-plans with a structured feedback block;
  accepted proposals keep their numbers. Open questions from the BA become proposals with a
  recommended answer instead of being settled silently by the planner. In
  `aspect_execution: parallel-implement` runs, picks name their aspect (`backend 3b`).
- **`sdlc`: business analysis labels its sources.** Every requirement and codebase claim in
  `01-business-analysis.md` carries `[fact]` (with `file:line` or a dated link), `[user]`,
  `[inference]` or `[hypothesis]`; a factual claim only the requester makes is a hypothesis
  until checked. The planner flags proposals that rest on an inference or a hypothesis.
  OpenSpec files stay label-free.

### Upgrade notes

- **The plan gate reads short replies.** `approve`, free text and `abort` work as before; a
  reply such as `3b` or `2a 5c` is now read as a proposal pick, not as free-text feedback.
  A run resumed across the upgrade may reach the gate with a plan that has no `## Proposals`
  section; answer it with `approve` or free text.
- **`01-business-analysis.md` now carries `[fact]` / `[user]` / `[inference]` / `[hypothesis]`
  labels.** Tools that parse the BA document by exact line text may need to allow them.
- **`/sdlc:discover` is typed only and runs one Opus agent (up to 60 turns) per run.** It is
  not metered by the pipeline's usage telemetry. Output goes to `docs/discovery/`, which you
  may want to add to `.gitignore` or commit deliberately.

## [2.6.0] — 2026-12-08 — marketplace v2.6.0 / sdlc v2.6.0

Laravel for Rust and Laravel for Go. Four plugins debut at 2.6.0, `sdlc` gets a minor bump for the
Rust and Go runners and project-shape probes, and both Inertia frontends get a patch for the new
backends; every other plugin keeps its version.

| Plugin | From | To |
|---|---|---|
| `go-foundation` | new | 2.6.0 |
| `inertia-react-plugin` | 2.1.1 | 2.1.2 |
| `inertia-vue-plugin` | 2.1.1 | 2.1.2 |
| `laravel-go-plugin` | new | 2.6.0 |
| `laravel-rust-plugin` | new | 2.6.0 |
| `rust-foundation` | new | 2.6.0 |
| `sdlc` | 2.5.0 | 2.6.0 |

### Added

- **Laravel for Rust and Laravel for Go stack providers.** Four new plugins, following the
  `*-foundation` + stack-provider split:
  - `rust-foundation` — shared skills, no agent or stack profile: `rust-conventions`,
    `cargo-tooling` (Cargo.toml, workspaces, rustfmt, clippy) and `rust-testing`
    (`#[tokio::test]`, test doubles, cargo-llvm-cov).
  - `go-foundation` — shared skills: `go-conventions`, `go-tooling` (go.mod, gofmt, go vet,
    golangci-lint) and `go-testing` (table-driven tests, httptest, the race detector).
  - `laravel-rust-plugin` (priority 100, `backend`) — detects the `laravel-rust` crate as a
    dependency in `Cargo.toml`; `laravel-rust-architect` for handlers, models, forward-only
    migrations, policies, jobs and the Inertia props contract.
  - `laravel-go-plugin` (priority 100, `backend`) — detects a `go.laravel.com` requirement in
    `go.mod`; `laravel-go-architect` with the same scope.
  - Both ship the eight agent skills of the official starter (`laravel/rust` @ `8869677`,
    `laravel/go` @ `a79ed16`, MIT, see each plugin's `THIRD_PARTY_NOTICES.md`). The Rust
    `docs-path` helper is ported from Node to bash + jq. The architects read the framework
    documentation bundled with the installed crate / module version.
  - **Project skills first.** When the project already defines its own skills in
    `.agents/skills/` (as the starters do), the architects and the phase prompts use those and
    fall back to the plugin copies only for skills the project lacks.
  - Hooks: the edited `.rs` file is formatted with `rustfmt` at the crate's edition, the edited
    `.go` file with `gofmt -w` (vendored and generated files skipped); config protection for
    `rustfmt.toml` / `clippy.toml` / `.golangci.*`; `cargo clippy --all-targets` after
    `laravel-rust-architect`, `go vet ./...` after `laravel-go-architect`.
- **`run-tool.sh --lang rust|go`** — applies when the root has `Cargo.toml` / `go.mod`. The new
  hooks need this `sdlc` core.
- **`project_shape` knows Rust and Go** — `detect-stack.sh` reports `cargo` / `go` as the package
  manager with `cargo test` / `go test ./...`, `cargo clippy --all-targets` / `go vet ./...`
  (`golangci-lint run` when its config exists), `cargo fmt` / `gofmt -w .` and
  `cargo check --all-targets` / `go build ./...`.

### Changed

- **Inertia frontends are backend-agnostic.** `inertia-react-architect` and
  `inertia-vue-architect` take the props contract from whichever backend architect ran
  (`laravel-architect`, `laravel-rust-architect`, `laravel-go-architect`) and know the shared-props
  middleware and typed-props calls of each. On a Laravel for Rust / Go backend they read the
  project's `.agents/skills/inertia-frontend` first. Dusk is suggested only on a Laravel PHP
  backend.
- **README** — badges count 25 stacks and 36 agents.

### Upgrade notes

- **Update `sdlc` first.** The Rust and Go hooks need `sdlc` 2.6.0 (`run-tool.sh --lang rust|go`).
  On an older installed `sdlc` they stay silent instead of failing.
- **Install `inertia-react-plugin` or `inertia-vue-plugin` for the frontend** of a Laravel for Rust / Go app; the new
  plugins cover only the backend aspect.
- **Laravel for Rust / Go projects now activate the new plugins.** They used to resolve to
  `vanilla` for the backend, so the pipeline's agents and phase prompts change there.
- **`/sdlc:security-init`** needs to be re-run to pick up the Rust, Go and Laravel for Rust / Go
  security patterns.

## [2.5.0] — 2026-12-01 — marketplace v2.5.0 / sdlc v2.5.0

OpenSpec projects, and the `mattpocock-skills` interview finally runs. Only `sdlc` changes;
every other plugin keeps its version.

| Plugin | From | To |
|---|---|---|
| `sdlc` | 2.4.0 | 2.5.0 |

### Added

- **OpenSpec projects.** When the project root has an `openspec/` directory, `business-analyst`
  also writes its analysis as an OpenSpec change in `openspec/changes/{task_slug}/` (proposal and
  spec deltas), the development planning pass writes `tasks.md` and the implementation pass ticks
  it, and `document-writer` runs `openspec validate --strict` and `openspec archive` before the
  commit, so the spec update ships in the same PR. Without the `openspec` CLI the change is left
  for a human to archive and the PR says so. Projects without `openspec/` are unaffected.

### Fixed

- **The `mattpocock-skills` interview never ran.** Three faults stacked: the dependency preflight
  looked for `skills/grill-me/SKILL.md`, but the plugin groups skills in category folders
  (`skills/productivity/grill-me/`), so it was always reported missing; `grill-me` is a
  `/grill-me` wrapper with `disable-model-invocation: true`, which the Skill tool refuses; and
  the call sat in the BA subagent's prompt, where no user can answer. The preflight now also
  matches one category folder, the dependency declares `grilling`, and the orchestrator runs the
  interview itself in Step 2 (interactive runs only), asking each round through
  `AskUserQuestion` with a recommended option, and writes the agreed decisions into `_brief.md`
  for the BA.

### Upgrade notes

- **With `mattpocock-skills` installed, interactive runs now start with an interview.** The
  orchestrator asks rounds of option questions before the BA phase; decline it to skip. Headless
  and batch runs are unchanged. The `mattpocock-skills missing skills: grill-me` warning disappears.
- **OpenSpec projects:** install the `openspec` CLI (`npm install -g @fission-ai/openspec`, Node
  22.20+, or the standalone binary) so the documentation phase can validate and archive the change.
  Without it the pipeline still writes the change and asks the reviewer to archive it.
- **Third-party `runtime-dependencies.json`** declarations of skills kept in a category folder
  (`skills/<category>/<skill>/`) now resolve.

## [2.4.0] — 2026-11-18 — marketplace v2.4.0 / sdlc v2.4.0

Swift and native Apple apps. Three plugins debut at 2.4.0 and `sdlc` gets a minor bump for the
Swift runner and the detection change; every other plugin keeps its version.

| Plugin | From | To |
|---|---|---|
| `apple-plugin` | new | 2.4.0 |
| `sdlc` | 2.3.0 | 2.4.0 |
| `swift-foundation` | new | 2.4.0 |
| `swift-plugin` | new | 2.4.0 |

### Added

- **Swift and Apple platforms stack providers.** Three new plugins, following the `*-foundation` +
  stack-provider split:
  - `swift-foundation` — shared skills, no agent or stack profile: `swift-conventions` (Swift 6
    language mode, value types, optionals, errors, generics, strict concurrency with actors,
    `Sendable` and MainActor default isolation), `swift-tooling` (`Package.swift`, `swift build` /
    `swift test`, `xcodebuild`, buildable folders / Tuist / XcodeGen, swift-format / SwiftFormat /
    SwiftLint) and `swift-testing` (Swift Testing, XCTest, async tests, test doubles).
  - `swift-plugin` (priority 100, `backend`) — detects `Package.swift`; `swift-architect` for
    SwiftPM libraries, swift-argument-parser CLIs and Vapor / Hummingbird servers.
  - `apple-plugin` (priority 300, `backend` + `frontend`) — detects an `.xcodeproj`, an
    `.xcworkspace`, a Tuist manifest or an XcodeGen `project.yml` in the root; `apple-architect`
    plus `swiftui-conventions`, `swiftui-state`, `swiftui-navigation`, one skill per platform
    (`ios-ipados`, `macos-app`, `watchos-app`) and `apple-testing`. Claiming `backend` too keeps
    `swift-plugin` inactive on app projects that also have a root `Package.swift`.
  - Hooks for both: the edited `.swift` file is formatted with the tool the project configured
    (`swift format` for `.swift-format`, `swiftformat` for `.swiftformat`, nothing otherwise);
    config protection for `.swiftlint.yml` / `.swift-format` / `.swiftformat`;
    `swift build --build-tests` after `swift-architect`, `swiftlint lint` after `apple-architect`
    when the project uses SwiftLint. Xcode builds have no hook — the architect compiles each
    touched platform target itself.
- **`run-tool.sh --lang swift`** — applies when the root has `Package.swift`, an `.xcodeproj` /
  `.xcworkspace`, `Project.swift` / `Tuist.swift` or `project.yml`. The Swift hooks need this
  `sdlc` core.
- **`project_shape` knows Swift** — `detect-stack.sh` reports `swiftpm` / `xcode` as the package
  manager, Swift Testing vs XCTest, `swift test` and `swift build --build-tests` for SwiftPM, and
  SwiftLint / swift-format / SwiftFormat commands only when their config exists.

### Changed

- **`file_exists` globs without `**/` are anchored to the project root** and may match a
  directory. Before, every glob was matched by file name up to four levels deep, so a rule like
  `*.xcodeproj` could never match (it is a directory) and a nested `ios/*.xcodeproj` in a Flutter
  or React Native app would have tied with their profiles. `**/name` rules (aspnet-core) behave as
  before.
- **The `security-guidance` marketplace entry is pinned to a commit `sha`.**
- **README** — banner gains a Swift chip; badges count 23 stacks and 34 agents.

### Upgrade notes

- **Update `sdlc` first.** The Swift hooks and the Swift project-shape probe need `sdlc` 2.4.0
  (`run-tool.sh --lang swift`). On an older installed `sdlc` the hooks stay silent instead of
  failing.
- **Custom `stack.md` profiles with a `file_exists` glob that does not start with `**/`** now
  match in the project root only. Prefix the rule with `**/` to keep the old four-level search.
  No profile shipped in this marketplace is affected.
- **Apple app projects now activate `apple-plugin`.** A repository with an Xcode project in the
  root used to resolve to `vanilla`, so the pipeline's agents and phase prompts change there.
  Building and testing need macOS with Xcode; the pipeline never archives, signs or uploads.
- **SwiftPM packages that only build for iOS or watchOS** resolve to `swift` by default — run
  them with `--stack=apple`.
- **`/sdlc:security-init`** needs to be re-run to pick up the Swift and Apple security patterns.

## [2.3.0] — 2026-11-16 — marketplace v2.3.0 / sdlc v2.3.0

Four new stack plugins and a marketplace-wide audit. Every plugin changed, so every plugin is
bumped; plugin versions follow the level of the change — minor where detection or hook behaviour
changed, patch for corrected guidance and patterns, and 2.3.0 for plugins that debut here.

| Plugin | From | To |
|---|---|---|
| `angular-plugin` | 2.1.0 | 2.1.1 |
| `aspnet-core-plugin` | 2.1.0 | 2.2.0 |
| `csharp-foundation` | 2.1.0 | 2.1.1 |
| `dart-foundation` | new | 2.3.0 |
| `dart-plugin` | new | 2.3.0 |
| `django-plugin` | 2.1.0 | 2.2.0 |
| `fastapi-plugin` | 2.1.0 | 2.2.0 |
| `flask-plugin` | 2.1.0 | 2.2.0 |
| `flutter-plugin` | new | 2.3.0 |
| `inertia-react-plugin` | 2.1.0 | 2.1.1 |
| `inertia-vue-plugin` | 2.1.0 | 2.1.1 |
| `java-foundation` | 2.1.0 | 2.1.1 |
| `java-plugin` | 2.1.0 | 2.2.0 |
| `js-foundation` | 2.1.0 | 2.1.1 |
| `kotlin-plugin` | new | 2.3.0 |
| `laravel-plugin` | 2.1.1 | 2.1.2 |
| `nestjs-plugin` | 2.1.0 | 2.1.1 |
| `nextjs-plugin` | 2.1.0 | 2.1.1 |
| `nodejs-plugin` | 2.1.0 | 2.2.0 |
| `php-foundation` | 2.1.1 | 2.1.2 |
| `python-foundation` | 2.1.0 | 2.1.1 |
| `python-plugin` | 2.1.0 | 2.1.1 |
| `react-native-plugin` | 2.1.0 | 2.1.1 |
| `react-plugin` | 2.1.0 | 2.1.1 |
| `sdlc` | 2.2.0 | 2.3.0 |
| `spring-boot-plugin` | 2.1.0 | 2.2.0 |
| `symfony-plugin` | 2.1.0 | 2.1.1 |
| `vue-plugin` | 2.1.0 | 2.1.1 |

### Added

- **Dart and Flutter stack providers.** Three new plugins, following the `*-foundation` +
  stack-provider split the Java, Python, PHP and C# stacks use:
  - `dart-foundation` — shared skills, no agent or stack profile: `dart-conventions`
    (Dart 3 null safety, records, patterns, sealed and class modifiers, async discipline),
    `dart-tooling` (pubspec constraints, pub workspaces/melos, analysis_options, format/analyze/fix,
    build_runner) and `dart-testing` (package:test, mocktail, async/stream matchers, coverage).
  - `dart-plugin` (priority 100, `backend`) — detects `pubspec.yaml`; `dart-architect` for
    packages, CLIs and shelf / dart_frog / `dart:io` servers.
  - `flutter-plugin` (priority 300, `backend` + `frontend`) — detects `sdk: flutter` in
    `pubspec.yaml`; `flutter-architect` plus `flutter-conventions`, `flutter-state-management`,
    `flutter-navigation` and `flutter-testing`. Claiming `backend` too is what keeps
    `dart-plugin` from activating alongside it on a Flutter project.
  - Hooks for both: `dart format` per edited file, config protection for
    `analysis_options.yaml`, `dart analyze` / `flutter analyze` after the architect.
- **Kotlin stack provider.** `kotlin-plugin` (priority 120, `backend`) detects the Kotlin JVM
  plugin in `build.gradle(.kts)`, `gradle/libs.versions.toml` or `pom.xml` — above
  `java-plugin` (100), below `spring-boot-plugin` (150). `kotlin-architect` plus
  `kotlin-conventions`, `kotlin-coroutines` and `kotlin-testing`; Gradle tooling reused from
  `java-foundation:build-tooling`. Hooks: Spotless / ktlintFormat on `.kt` edits, config
  protection for `detekt*.yml`, `compileKotlin compileTestKotlin` after the architect.
- **`project_shape` knows Kotlin tooling** — Kotest as the test framework, detekt / ktlint as
  lint and ktlint as format when Spotless is absent, Kover as coverage.
- **`run-tool.sh --lang dart`** — applies when `pubspec.yaml` exists in the project root.
- **`project_shape` knows Dart and Flutter** — `detect-stack.sh` reports `dart` / `flutter` as
  the package manager, `dart test` / `flutter test`, `dart analyze` / `flutter analyze`,
  `dart format .`, coverage availability, and pub workspaces / melos as a monorepo.

### Fixed

Marketplace-wide audit of every stack plugin against current framework documentation.

- **Detection.** `file_exists` rules now accept globs (`**/appsettings.json`), so
  `aspnet-core-plugin` detects at all — the rule was read as a literal path and every .NET
  project resolved to `vanilla`. `.slnx` solutions count as .NET. `nodejs-plugin` no longer
  matches on `@types/node` / `engines`, which sent Vite SPAs to the backend architect and
  halted Laravel and Symfony projects on a priority tie — a framework-less Node service now
  needs `--stack=nodejs`. Django's `manage.py` rule checks the file content (Flask-Script
  projects tied with Django); Django, FastAPI and Flask also read `Pipfile` / `setup.py` /
  `setup.cfg`; `FastAPI==` matches case-insensitively; Spring Boot is found through a Gradle
  version catalog.
- **Hooks.** `dotnet format` received an absolute path and formatted nothing. Gradle projects
  on `java-plugin` and `spring-boot-plugin` had no compile check (a second SubagentStop entry
  runs `./gradlew -q compileJava`); `kotlin-plugin` gained the Maven counterpart.
- **Security patterns.** `core_cloud_access_key` did not compile in Python `re`. Rules that
  could not match their target or fired on safe code were rewritten and tested against
  samples (PHP, Laravel, Symfony, Java, Spring, C#, ASP.NET, Python, Flask, FastAPI, JS,
  Next.js, React Native); exact duplicates of foundation rules were removed.
- **Guidance brought to current majors, with the older form kept as a one-line version
  boundary:** Next.js 16 (async `params`/`cookies`, `proxy.ts`, uncached `fetch`,
  `useActionState`, `updateTag`), NestJS 12 + Prisma 7, React Router 7/8, vue-router 5,
  Angular 22 (Vitest default), RNTL 14, MMKV 4, Inertia 3 (lowercase `pages/`, Wayfinder),
  Laravel 11–13 (Boost MCP tool names, policies, CSRF middleware, `db:table`), Symfony 7.4/8
  (Voter signature, `EnumType`, non-destructive fixtures), Spring Boot 4 / Hibernate 6,
  .NET 10 (EF tooling, config precedence, record example), FastAPI (PyJWT + pwdlib, explicit
  commit), Flask (`flask check` does not exist), Django 5.1+/6.
- **Docs.** Install commands in eight plugin READMEs pointed at the old `ROLIQUE/claude-plugins`
  marketplace; "Stop hook" descriptions now match the PostToolUse / SubagentStop hooks that
  ship.

### Upgrade notes

- **Update `sdlc` first.** The Dart and Kotlin hooks and the Dart / Flutter project-shape probe
  need `sdlc` 2.3.0 (`run-tool.sh --lang dart`). A plugin `dependencies` entry cannot carry a
  version, so on an older installed `sdlc` the Dart hooks stay silent instead of failing.
- **Framework-less Node services** no longer auto-detect as `nodejs`; run with `--stack=nodejs`.
  Projects with Express, Fastify, Koa, Hapi, Hono or NestJS are unaffected.
- **.NET projects now activate `aspnet-core-plugin`.** They used to resolve to `vanilla`, so the
  pipeline's agents and phase prompts change on those projects.
- **Laravel agents run Artisan through Bash.** Laravel Boost has no Artisan or route tool; it is
  used for schema, read-only SQL and documentation lookup.
- **`/sdlc:security-init`** needs to be re-run to pick up the corrected security patterns.

## [2.2.0] — 2026-10-26 — marketplace v2.2.0 / sdlc v2.2.0

A smaller orchestrator skill and explicit invocation rules. Only `sdlc` is bumped; every other
plugin keeps its version and needs no update. One behavior change: `/sdlc:batch` and
`/sdlc:security-init` now run only when typed — Claude no longer starts them from a
natural-language request.

### Changed

- **`pipeline-orchestrator/SKILL.md` split into a core and on-demand references.** The core
  (106 KB → ~70 KB) keeps what every run executes: the run-plan fast path, Step R's decision,
  the gates, Step 3 dispatch, Steps 4–5, base prompts and the hard rules — now placed right
  after the language policy, so they sit inside the part of a skill Claude Code re-attaches
  after compaction. Text read only on a branch moved verbatim to
  `skills/pipeline-orchestrator/references/`: `fallback-steps.md` (inline Steps 0a–1c),
  `resume.md` (R-1…R-5), `parallel-aspects.md` (experimental 3b) and `telemetry.md` (the
  `phases[]` mapping and `_telemetry.json` shape for a jq-less run). Each step keeps its
  heading in the core with a pointer to where its fallback lives.
- **Run plan without the hook.** When no RUN PLAN block is in context — `/sdlc:batch` runs the
  skill inside a subagent, where `UserPromptSubmit` does not fire — the orchestrator now runs
  `scripts/run-plan.sh` once and uses its JSON, instead of walking the inline algorithms.
- **Invocation frontmatter.** `/sdlc:batch` and `/sdlc:security-init` set
  `disable-model-invocation: true`: both have side effects (a fan-out of pipelines, files
  written into the project), so they run only when typed, and their descriptions leave the
  per-session skill listing. `pipeline-orchestrator`, `batch-pipeline` and
  `architect-conventions` set `user-invocable: false` — they are reached through
  `/sdlc:start`, `/sdlc:batch` and agent `skills:` preloading, never typed. The orchestrator
  runs at `effort: medium`: with a run plan its turns are dispatch and gate bookkeeping. Phase
  agents keep their own `effort`, so the override does not reach them.

## [2.1.1] — 2026-10-26 — marketplace v2.1.1 / sdlc, laravel-plugin, php-foundation v2.1.1

Patch release for runtime contracts that broke or slowed `/sdlc:start` on marketplace installs
and in auto mode. Only the three plugins with changes are bumped; every other plugin stays at
2.1.0 and needs no update. No breaking changes.

### Fixed

- **Agent roster on marketplace installs.** `run-plan.sh` took the version directory for the
  plugin name whenever the path held `/plugins/` — which `~/.claude/plugins/cache/…` always
  does — so the roster read `2.0.0:laravel-architect` and every framework-agent dispatch failed.
  The name now comes from the plugin manifest, with the version-directory rule as fallback.
- **Handoff guard under `SubagentHandback`.** From Claude Code v2.1.271 an agent may deliver its
  report through the `SubagentHandback` tool, leaving `last_assistant_message` empty, so
  `phase-output-guard.sh` blocked every compliant phase once and `last_message_chars` read 0.
  Both hooks now read the handed-back report from the subagent transcript
  (`agent_transcript_path`), and the guard also runs as `PreToolUse(SubagentHandback)`, denying
  a non-compliant hand-back once before the orchestrator receives it.
- **Post-implement findings reach the orchestrator.** `post-implement-check.sh` reported only
  through `systemMessage`, which is shown to the user and never to the model, so the 3e retry
  hint could not fire. It now also logs a `post_check` row that `agent-result-context.sh` relays
  in the `PostToolUse(Agent)` context of that dispatch.
- **Laravel convention skills.** `laravel-plugin/stack.md` named them `laravel:…`; the plugin
  namespace is `laravel-plugin:…`. New CI step `scripts/ci/check-skill-refs.sh` resolves every
  convention-skill reference against plugin manifests and `runtime-dependencies.json`.
- **Run plan near the context cap.** A Laravel + Inertia-Vue plan was ~9.4K of the 10,000-char
  `additionalContext` cap, past which Claude Code swaps it for a 2K preview and the fast path is
  lost. The hook drops diagnostics the orchestrator never reads (~7.4K now) and, if the plan
  still exceeds the cap, writes it to `${CLAUDE_PLUGIN_DATA}/run-plan/` and injects a pointer.

## [2.1.0] — 2026-10-17 — marketplace v2.1.0 / all plugins v2.1.0

Static and repeated orchestration work moves off the session model into hooks and bash + jq
scripts. The orchestrator's job becomes reading precomputed answers and asking the two human
gates; stack hooks learn where their toolchain actually lives and finally run from an installed
plugin. No breaking changes: every new hook fails open, and the inline algorithms remain the
fallback when `jq` is missing or hooks are disabled.

### Added

- **Precomputed run plan.** `hooks/user-prompt-run-plan.sh` (`UserPromptSubmit`) runs
  `scripts/run-plan.sh` when `/sdlc:start` is typed and injects one context block covering
  orchestrator Steps 0a–1c and the task slug: dependency preflight (`scripts/deps-preflight.sh`),
  cache-aware stack detection, git-flow detection with task-type classification (the
  `task-type-patterns.json` regexes run in jq) and branch proposal, diff signals, skip rules,
  the `sdlc.local.yaml` subset, RESOLVER workflow resolution, roster and `phase_status` seed,
  plus the pre-rendered 🔌 / 🎯 / 🌿 / ✂️ / `workflow:` blocks. The branch gate and the plan
  approval stay interactive; the inline algorithm in `SKILL.md` remains the fallback.
- **Handoff-contract guard.** `hooks/phase-output-guard.sh` (`SubagentStop`) verifies the
  deliverable file and the required compact-summary lines per phase, applies security
  fact-forcing and the 3000-token budget, and returns `decision: block` so the agent finishes
  in place instead of being re-dispatched. Blocks at most once (`stop_hook_active`).
- **Per-dispatch telemetry context.** `hooks/agent-result-context.sh` (`PostToolUse` on `Agent`)
  injects the dispatch's measured usage record, the running phase/nested totals and the 💸
  cost-cap block when exceeded; the orchestrator no longer calls `usage-report.sh` per phase.
- **Resume reminder.** `hooks/session-start-run-context.sh` (`SessionStart`) prints one line
  about an in-progress run on `startup`/`resume`/`compact` while the state file is fresh.
- **Runtime resolver for stack hooks.** `hooks/_runner-lib.sh` + `hooks/run-tool.sh --lang …`
  decide, per language, whether the stack applies to the project at all and whether the tool
  runs locally, inside a running Docker Compose service (`--service-hint`, auto-detected service,
  existence check inside the container), or not at all. Explicit `{lang}_runner` overrides in
  `sdlc.local.yaml` win. Docker answers are cached for 10 minutes. All 19 stack `hooks.json`
  formatter and `post-implement-check` commands route through it; `post-implement-check.sh`
  gains `--lang` / `--service-hint`.
- **`project_shape`** in `scripts/detect-stack.sh` (`--shape-only`): package manager, runner
  prefix, test / lint / format / typecheck commands, test framework, coverage, CI, monorepo.
  Forwarded to every agent in the per-call trailer; architects, QA and the developer read it
  instead of re-detecting on each pass.
- **Scripts behind commands.** `scripts/finalize-telemetry.sh` (writes `_telemetry.json`, prints
  the final summary; reads the new `json post-checks` fence in `05-post-checks.md`),
  `scripts/pr-prepare.sh` (git context, commit, push for the documentation phase),
  `scripts/batch-plan.sh` (batch Steps 1–3 with verbatim blocks), `scripts/doctor.sh`,
  `scripts/list-stacks.sh`, `scripts/security-init.sh`. The commands and skills are now
  script-first with the inline algorithm as the no-`jq` fallback.
- **Hooks for `inertia-vue-plugin` and `inertia-react-plugin`** (formatter, config protection,
  batched typecheck after the inertia architects, which the vue/react matchers never covered).
- Test suites for every new script and hook (run by CI's `test-*.sh` sweep).

### Changed

- Architect, QA and developer prompts no longer instruct agents to run formatters, `phpstan`,
  `ruff check` or `tsc` themselves: the PostToolUse hook formats each file and the
  `SubagentStop` hook runs the batched check. `architect-conventions` step 8 says so.
- `post-implement-check.sh` header: `SubagentStop` cannot deny a permission but can
  `decision: block`; this hook deliberately only advises.
- `doctor.sh` / `/sdlc:doctor` parse the `--lang … --` form of stack guard commands.

### Security

- `pr-prepare.sh` strips userinfo from `remote_url` and from `push_error`, so a token embedded in
  the origin URL never reaches the model context.
- `user-prompt-run-plan.sh` treats the working directory as the plugin dev root only when it is
  the hook's own source tree; an untrusted repository can no longer plant `stack.md` profiles
  that end up in the injected run plan.
- In Docker mode `run-tool.sh` passes arguments under the project root as root-relative paths
  (tolerating `//` and symlinked roots) instead of leaking host absolute paths into the container.

### Fixed

- **The run-scoped guards never ran from an installed plugin.** All 16 stack plugins located
  `config-protection.sh` / `post-implement-check.sh` at `${CLAUDE_PLUGIN_ROOT}/../sdlc/hooks/`,
  which exists in a dev checkout but not in the cache, where the layout is
  `cache/<marketplace>/<plugin>/<version>/`. Both guards exited 0 without running. The lookup
  now also tries `../../sdlc/<own version>/hooks/`, then any sdlc version not marked
  `.orphaned_at`. Covered by the new `test-stack-hooks.sh`.
- **`config-protection.sh` allowed every edit on Windows.** The payload's paths arrive with
  backslashes there, so neither the basename nor the root-relative path ever matched a glob.
  Both are now compared with `/` as the separator, and the stack plugins' lookup normalizes a
  backslashed `${CLAUDE_PLUGIN_ROOT}` the same way.
- **The per-edit formatter hooks never formatted anything.** They read the edited path from
  `$CLAUDE_FILE`, which Claude Code does not set; the path arrives in the stdin payload as
  `tool_input.file_path`. All 16 now read it from there, with `jq`, falling back to `python3`.
- **Step 0a-2's filesystem fallback looked in the wrong place** (`cache/{plugin}/skills/…`),
  so every dependency read as missing whenever `mcp__skills__list_skills` was unavailable.

The four fixes above are from PR #32 (@viktorplus); the stack formatter and `post-implement-check`
commands combine its script lookup and `tool_input.file_path` payload read with the `run-tool.sh`
routing added in this release, and `test-stack-hooks.sh` now exercises that combined form in the
installed cache layout.

### Known limitations

- The run-plan hook relies on `UserPromptSubmit` receiving the raw `/sdlc:start …` text. Claude Code
  also has a separate `UserPromptExpansion` event for slash commands, and this has not been verified
  in a live session. If the hook does not fire, `/sdlc:start` runs its inline algorithm unchanged,
  with the same output and more tool calls.
- Docker detection reads the first compose file found; merged override files are not combined, and
  only the `development` block of `phase_command_overrides` is consulted for runner overrides.
- `qa_iterations_used` and `qa_status` are still parsed by the orchestrator and passed to
  `finalize-telemetry.sh` via `--extra`; the usage log does not carry summary text.

## [2.0.0] — marketplace v2.0.0 / all plugins v2.0.0

Per-phase cost stops being a guess, a crashed run stops costing twice, QA and security stop
waiting on each other, and the `Skill` tool starts actually being available to the agents that
were told to use it.

### Breaking

Read this section before upgrading. Each entry is breaking because something that used to be
valid now is not, or produces a different shape.

- **`_telemetry.json` changes shape.** Per-dispatch entries gain `agent_id`, `model_id`,
  `pass`, `group_index`, `started_at`, `completed_at`, and the file gains
  `usage_source_summary`, `nested_cost_usd` and `total_cost_usd_including_nested`.
  `total_cost_usd` keeps its old meaning — phase dispatches only — so `cost_scope` stays
  truthful, but anything parsing this file needs updating.
- **The run marker becomes a state file** (`schema_version: 2`). `.claude/.sdlc-run-active.json`
  keeps `task_slug`, `started_at`, `roster` and `phase_agents` so the hooks are backward
  compatible, and adds the decisions a resume cannot re-derive. Freshness is now judged by
  `updated_at` falling back to `started_at`.
- **Workflow recipes gain a `parallel` construct**, and `Phase N/total` counts **steps**, not
  phases. The members of a group share an `N`. A recipe using `parallel` will not load on
  v1.x, and any tooling that parsed `Phase N` as a phase index must now treat it as a step
  index.
- **`security-analyst` is report-only.** It has no `Edit` tool and never changes code. If you
  relied on the security phase applying its own fixes, that work now happens in a
  `[pass:fix]` dispatch by the development architect, followed by a QA `[pass:verify]` rerun.
  Its compact summary replaces `FIXES_APPLIED` with `MUST_FIX` and adds
  `ENTRY_POINTS_CHECKED` / `CALLERS_TRACED`.
- **The dispatch `description` contract is load-bearing.** `Phase {N}/{total}: {phase}[ — {aspect}][ [pass:…]]`
  is parsed by three consumers. A free-form description silently breaks model enforcement, the
  off-roster deny message, and telemetry attribution.
- **Backend architects moved their API/props contract from the implementation report to the
  plan.** It now lives under a section headed exactly `Contract for frontend` in
  `02-development-plan{-aspect}.md`. Anything reading the contract out of
  `02-development-backend.md` must be repointed.
- **Cache locations moved** to `${CLAUDE_PLUGIN_DATA}/stack-cache/` and
  `${CLAUDE_PLUGIN_DATA}/deps-preflight.json`, falling back to `~/.claude/.sdlc-*` when the
  variable is unset.
- **Hook timeouts were in the wrong unit.** Stack plugins declared `"timeout": 30000`, meaning
  30000 *seconds*. They now declare `30` (60 for the JVM stacks).
- **Agent frontmatter contract changed** — see Added. Notably `tools:` must include `Skill` for
  any agent expected to invoke one.
- **`CONTRIBUTING.md` describes the current layout.** It documented `packages/<stack>/` and
  `stack-manifest.json`, neither of which has existed since v1.0.
- **`detect-stack.py` and `usage-report.py` are gone**, replaced by `.sh` equivalents with the
  same contracts. There is no Python anywhere in this repository any more.

### Added

- **Measured telemetry.** `dispatch-log.sh` (`PreToolUse`/`SubagentStart`) and
  `subagent-usage.sh` (`SubagentStop`) append to `docs/plans/{slug}/_usage.jsonl`;
  `scripts/usage-report.sh` pairs and attributes them. Usage is summed from each subagent's own
  transcript, **deduplicated by `message.id`** — one API response spans several lines with the
  same id, and summing them naively inflates the total 2.5–3×. Prices come from
  `references/pricing.json`, one source of truth. Nested dispatches (a phase agent spawning
  `Explore` or a superpowers skill) are metered into `nested_cost_usd`.
- **`/sdlc:start --resume`.** Re-enters at the first group with unfinished members. Guards: it
  halts if `HEAD` is not the branch the run recorded, and re-runs a plan pass whose file is
  missing rather than presenting an approval gate for a plan that does not exist. Starting
  fresh over a live state file prompts three ways rather than overwriting artefacts.
- **Parallel phase groups.** `default`, `bugfix`, `hotfix` and `refactor` run
  `{parallel: [qa, security]}`. A group is dispatched as several foreground `Agent` calls in
  one assistant message; failure, retry and skip are per member; the cost cap is checked once
  per group.
- **Security fix pass and QA verify rerun**, with an explicit four-outcome table: a failed
  security review produces no fix pass (no trustworthy findings to apply), and a failed QA
  produces no verify rerun (no passing baseline to compare against).
- **Run-scoped guard hooks**, all inert outside a run: `pre-commit-guard.sh` (denies
  `--no-verify` and staged secrets, naming `file:line`; scans added lines only, so removing a
  secret is never blocked), `config-protection.sh` (denies mid-run tooling-config edits unless
  `task_type` is `chore`), `post-implement-check.sh` (runs the stack's typecheck once per
  architect and relays failures as a retry hint).
- **Agent capability frontmatter** across every agent: `skills: [sdlc:architect-conventions]`
  on the 24 stack agents, `maxTurns` everywhere, `memory: project` on architects, specialists
  and security-analyst, and `Skill` in `tools:` for the 28 agents the orchestrator tells to
  invoke one.
- **`user-invocable: false` and `paths:`** on all 61 convention skills — hidden from the `/`
  menu, and auto-activated only under the paths they are about. The pipeline invokes them
  explicitly, so `paths` cannot break a run.
- **`when:` conditions** on phase members (`complexity == small|medium|large`), evaluated after
  BA. When BA was skipped or emitted no `COMPLEXITY:` line the member **runs** — an unevaluated
  condition is unknown, not false.
- **Project-local workflow recipes** in `<project>/.claude/sdlc-workflows/`, validated against
  the same schema and marked `(project-local)` in the announce line.
- **Opt-in post-check fix pass** (`post_check_fix_attempts`, cap 1). A check that is wrong
  about the code is reported, never edited.
- **Experimental `aspect_execution: parallel-implement`** — plan passes stay sequential behind
  one approval gate, implementation passes run concurrently, but only when three deterministic
  invariants hold over the approved plans. Off by default, and documented as constraining what
  the plans declare rather than what an agent can reach.
- **`userConfig`** in the sdlc plugin: `noninteractive`, `default_cost_cap_usd`,
  `stack_cache_ttl_hours`, `post_check_fix_attempts`.
- **CI** (`.github/workflows/ci.yml`): shellcheck and `bash -n`, all test harnesses, schema
  validation, README agent-table drift, relative-link resolution, and
  `claude plugin validate --strict` for all 24 plugins. Plus `scripts/ci/*.sh`, all bash.
- **Eval suite** (`plugins/sdlc/evals/`), four cases, run as a manual `workflow_dispatch` job
  since they make real model calls.
- **`plugins/sdlc/security-patterns.yaml`** — six `core_`-prefixed stack-agnostic rules.

### Fixed

- **No agent had `Skill` in its `tools:` allowlist.** Every documented skill invocation in the
  marketplace was dead text: the "First: load `sdlc:architect-conventions`" line in 24 agents,
  `architect-conventions` steps 1/7/9, and the `Apply skills: …` list every `stack.md` passes
  into the dispatch prompt. Confirmed by headless dispatch probes before and after.
- **The documented model-resolution order was stale.** It is per-invocation parameter →
  frontmatter → `CLAUDE_CODE_SUBAGENT_MODEL` → session model, so that variable alone does not
  override the enforcement layers; `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` (Claude Code v2.1.257+)
  does. The repo documented the reverse in six places — accurate before Claude Code v2.1.251,
  and not updated since. `/sdlc:doctor` now warns only on `_FORCE`.
- **Skip-rule 4 was too easy to trip.** Skipping the security phase now requires two empty
  checks: a widened path regex, and a content check over the **added** lines of the diff.
  Either hit keeps security in the pipeline.
- **`typo-fix` could not match Ukrainian.** Its patterns moved into
  `references/task-type-patterns.json` with `опечатк`, `одрук`, `форматув`, `перейменув` — the
  last two carrying no left boundary, since Ukrainian prefixes attach directly to the stem.
- **Four SPA frontend architects read nothing about a backend contract.** `vue`, `react`,
  `angular` and `rn` now read it from the backend plan and report a divergent response as a
  `BLOCKER` rather than adapting to it.
- **`java-plugin/security-patterns.yaml` duplicated `java-foundation` byte for byte.** Deleted;
  `java-plugin` already depends on `java-foundation`. Zero `rule_name` collisions remain.
- **`references/pricing.json` had two wrong prices** — found by the cost research this
  release's own telemetry work motivated. Sonnet was priced at `$3/$15`; the `$2/$10`
  launch rate became the standard price and the scheduled increase was cancelled, so every
  measured Sonnet dispatch was **overstated by 50%**. Fable 5.1 and Mythos 5.1 read cache
  at `0.025x`, not the `0.1x` every other tier uses — a 43% overstatement on a cache-heavy
  dispatch. Both fixed, both now pinned by tests.
- **The `hotfix` cost cap would have fired on healthy runs.** `$2.50` sat on a modelled
  healthy hotfix cost of `$2.45` — exactly what its own comment says a runaway guard must
  never do. Raised to `$8.00`; `docs-only` from `$0.20` to `$0.40` on the same reasoning.
- **Two dead documentation links** (`ARCHITECTURE.md` → a never-committed ADR, `CONTRIBUTING.md`
  → a pre-`plugins/` schema path), and the broken `yq '.frontmatter'` schema-validation recipe
  in the README, which could never have worked.

### Changed

- **The README cost section is rebuilt from the way dispatches actually bill.** The old
  table modelled each phase as one API request; an agentic loop re-sends its whole context
  every turn, which makes cost roughly quadratic in dispatch length and the old figure low
  by 2–3×. A medium feature models at ~$6 cached, ~$21 cache-cold.
- `docs/cost-baseline.md` and `MODEL-ROUTING.md` now defer to measured numbers. The estimates
  remain as reasoning, explicitly superseded by whatever your own baseline says.
- `README.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md` and `plugins/sdlc/README.md` rewritten
  against the shipped design.

## [1.5.0] — marketplace v1.5.0 / sdlc plugin v1.5.0

Branch *creation* on a git-flow project can now go through the real `git flow` CLI (AVH
edition) instead of always shelling out to raw `git checkout -b`.

### Added

- **`git flow <subcommand> start` branch creation** (`references/GIT-FLOW.md` new Step
  F-2a). Used only when all hold: the detected model is `git-flow`, the `git flow` binary is
  installed, the repo has actually run `git flow init` (`gitflow.branch.master` and
  `gitflow.branch.develop` are both set — a bare `gitflow.prefix.*` key does not count), and
  the task type maps to a native subcommand (`feature`, `release`, `hotfix`). `bugfix`,
  `fix`, `refactor`, `docs`, and `chore` intentionally keep using `checkout -b`: AVH
  git-flow's own `bugfix` subcommand bases off `develop`, which contradicts this pipeline's
  `{REL}` else `{MAIN}` policy for that type (`GIT-FLOW.md` Step D-1).
- `detect-git-flow.sh` now reports two new read-only fields, `git_flow_cli_available` and
  `git_flow_initialized`, alongside the existing topology signals. Neither installs the
  binary nor runs `git flow init` — the detector stays observation-only per its existing
  contract.
- When the git-flow CLI path does not apply (binary missing, not initialized, or a
  non-native task type), the pipeline **silently** falls back to `checkout -b` — this is the
  pre-existing behavior, not a degraded mode, so it does not interrupt the Step F gate with a
  warning.
- `/sdlc:doctor` reports the branch-creation method that would be used and flags the two
  actionable cases: git-flow detected but the CLI is missing, or detected but not
  initialized.
- `plugins/sdlc/skills/pipeline-orchestrator/SKILL.md`'s git command allowlist gained `git
  flow version` (read-only CLI probe) and `git flow {feature|release|hotfix} start {topic}`
  (mutating, conditioned on Step F-2a) — the orchestrator never runs `git flow init` or
  `git flow ... finish` itself.
- Two new fixture cases in `test-detect-git-flow.sh` (48 → 53 assertions) covering
  prefix-only config (not initialized) vs. fully initialized (`branch.master` +
  `branch.develop` set).

Also adds session-scoped caching for stack-profile detection, to cut the token cost of
`/sdlc:start` and `/sdlc:doctor` re-running the same Glob+Read+parse pass over every
installed plugin's `stack.md` on every invocation.

- **`scripts/detect-stack.py`** — a read-only reimplementation of `pipeline-orchestrator/
  SKILL.md` Step 0b and Step 0b-aspects (profile matching, per-aspect winner resolution,
  aspect-tie detection) as a standalone script. Never raises on a malformed `stack.md`; skips
  it and records a `parse_errors` entry instead.
- **`hooks/session-start-stack-cache.sh`** — a new `SessionStart` hook, registered in
  `hooks/hooks.json` alongside the existing `PreToolUse` model-enforcement hook. Runs
  `detect-stack.py --write-cache` on `startup`/`resume`/`clear` (skips `compact`/`fork`,
  where the repo can't have changed) and writes the result to
  `~/.claude/.sdlc-stack-cache/{sha1(repo-path)[:16]}.json`. Prints nothing — a
  `SessionStart` hook fires on every session on the machine, so any stdout here would be a
  token cost paid unconditionally to save tokens conditionally.
- **`pipeline-orchestrator/SKILL.md` Step 0b** gained a cache fast-path (mirroring Step 0a's
  "Fast-path / Full scan / Cache invalidation" structure): a fresh, repo-matching cache with
  no recorded `aspect_ties` is adopted directly, skipping the Glob+Read+parse pass. A
  recorded aspect tie still HALTs the gate exactly as the inline algorithm would — the cache
  is never allowed to silently resolve a tie the full scan would have surfaced. New
  `--redetect-stack` flag (mirrors `--redetect-git-flow`) forces a full scan.
- **`/sdlc:doctor`** now runs `detect-stack.py` for its own stack-profile check (reusing the
  one algorithm instead of a second hand-rolled copy) and additionally reports the session
  cache's presence, age, and whether it agrees with the fresh detection — kept deliberately
  separate from the "always fresh" fresh-scan result, same principle as its existing
  git-flow-cache-disagreement check.
- `test-detect-stack.sh` — 23 assertions covering vanilla/Laravel/full-stack detection, a
  fabricated aspect tie (must be recorded, never silently resolved), a malformed `stack.md`,
  an empty plugins root, and `--write-cache`.

## [1.4.1] — marketplace v1.4.1 / sdlc plugin v1.4.1

Fixes three related defects in task-type classification and recipe selection introduced by
1.4.0's git-flow work, discovered when a Ukrainian-language `/sdlc:start` description failed
to select the `refactor` recipe and fell all the way back to the full 5-phase `default`
pipeline.

### Fixed

- **Every Cyrillic keyword in task-type classification was permanently dead.** ECMAScript
  `\w` is `[A-Za-z0-9_]`, so `\b` never asserts a boundary next to a non-Latin character —
  with or without the `u` flag. `GIT-FLOW.md` Step C-2's Ukrainian patterns (`\bрефактор\b`,
  `\bтерміново\b`, `\bвиправ`, ...) never matched anything, in any input, since the feature
  shipped. The table now lives in `plugins/sdlc/references/task-type-patterns.json` as
  complete, ready-to-compile regex sources using Unicode property escapes
  (`(?<![\p{L}\p{N}])` / `(?![\p{L}\p{N}])`) instead of `\b`, and gained several previously
  missing Ukrainian stems (`bugfix`, `chore`, and broader `feature` coverage).
- **`arguments_pattern` on a `task_type`-mapped recipe could silently veto a correct
  classification.** `RESOLVER.md` Step 1 rule 3 re-checked a recipe's own (narrower, English
  -only) `arguments_pattern` after the authoritative classifier had already named a
  `task_type` — so even a fixed Ukrainian classification could still be discarded by
  `refactor.yaml`'s Latin-only regex. `arguments_pattern` is no longer read by rule 3; every
  built-in recipe's `match` block now carries only measurable signal constraints
  (`loc_touched_max`, `config_only`), and is removed entirely from `refactor.yaml`, which had
  nothing else. New Step 1b in `RESOLVER.md` documents the split: a constraint *selects* in
  rule 4, it only *vetoes* in rule 3.
- **`bugfix`, `hotfix`, and `docs-only` were unreachable on a freshly created branch.**
  `loc_touched_max` and `config_only` never evaluate to true while `diff_scope ==
  "prospective"` (correct for rule 4, where an unmeasurable diff must not select a recipe) —
  but rule 3 was applying the same all-fail treatment to an already-`task_type`-confirmed
  recipe, on what Step 0c calls "the most common way to start a run". Rule 3 now treats an
  unmeasured signal constraint as not applicable rather than failed.
- Added `plugins/sdlc/scripts/test-task-typing.sh` — compiles every pattern in
  `task-type-patterns.json` and asserts classification outcomes (Ukrainian, English, false
  -positive guards, precedence), plus a standing sanity check that no pattern regresses to a
  literal `\b`.

### Known limitation (not fixed here)

- The `typo-fix` skip-rule (`pipeline-orchestrator/SKILL.md` Step 0c-2, rule 1) matches
  `$ARGUMENTS` with its own English-only, start-anchored regex and has the same language
  blind spot. It gates BA-skipping for trivial typo fixes, not recipe selection — left for a
  follow-up.

## [1.4.0] — sdlc plugin v1.4.0

Makes the pipeline git-flow aware. Until now it had no branch logic at all: `/sdlc:start` ran
on whatever branch happened to be checked out, and `gh pr create` was never given a `--base`,
so on a git-flow project every PR silently landed against `main`. The pipeline now detects the
project's branching model **and its actual naming convention**, classifies the task type, puts
the run on an appropriate branch, and targets the PR at the correct base.

### Added

- **Branching-model detection** — `plugins/sdlc/scripts/detect-git-flow.sh`, a read-only shell
  script that emits one JSON object: `git-flow` vs `github-flow`, confidence and provenance,
  default/develop/release branches, and the naming convention learned from the repo's own
  branches (separator, word separator, ticket-key pattern, prefix histogram). Shipped with
  `test-detect-git-flow.sh` (15 fixture repos, 46 assertions). Prefixes seen only **once** are
  discarded as noise — a typo in branch history must not become a learned convention.
- **Documented-convention scan** — `CLAUDE.md`, `.claude/rules/*.md`, `CONTRIBUTING.md`,
  `.cursorrules`, PR templates. An explicitly documented rule **outranks** the branch
  histogram, and a rules/topology conflict is surfaced rather than silently resolved.
- **Task-type classification** — deterministic keyword table with a fixed precedence order
  (`hotfix > release > bugfix > fix > refactor > docs > chore > feature`), overridable with
  `--type=NAME`. Drives the branch prefix, the merge target, and the workflow recipe.
- **Merge-target policy** — `feature`/`fix` → `develop`; `bugfix`/`hotfix` → the active
  `release/*` or `main`; `release` → `main`. github-flow collapses every row to the default
  branch. A `hotfix`/`release` PR carries a "requires back-merge to develop" note (opening that
  second PR remains out of scope).
- **Interactive branch gate** — prints the model, convention, task type and proposed branch,
  then offers create / continue / rename / change type / abort. "Continue" is withheld on a
  base branch, which would otherwise produce a `main → main` PR.
- **`git:` block in `.claude/sdlc.local.yaml`** — authoritative override for model, branches,
  naming and per-type policy, plus `auto_create_branch: false` for CI.
- **Detection cache** `.claude/.sdlc-git-flow.json` — trusted for 30 days once confirmed,
  busted by `--redetect-git-flow`, always bypassed by `/sdlc:doctor`. Excluded from version
  control via `.git/info/exclude`, like the run marker.
- **`/sdlc:doctor`** reports the effective model, its provenance, the learned convention, the
  branch a run would create, and whether the cache disagrees with fresh detection.
- **`references/GIT-FLOW.md`** — the full algorithm, kept out of the orchestrator skill body
  the same way `workflows/RESOLVER.md` is.

### Fixed

- **Skip-rules measured the diff against a hardcoded `origin/main`.** On a git-flow project a
  feature branch's base is `develop`, so `LOC_TOUCHED` counted everything released since the
  last merge-back and every skip-rule decision built on it was wrong. The base is now the
  detected `base_branch`.
- **Prospective runs no longer trigger every skip-rule.** A freshly created branch has an empty
  diff, which read as `WHITESPACE_ONLY`, vacuously `CONFIG_ONLY`, and `LOC_TOUCHED = 0` —
  skipping business analysis, QA *and* security, and satisfying every recipe's
  `loc_touched_max` ceiling. `COMMITS_AHEAD == 0` now takes the same conservative path as a git
  error (no rule fires) and marks `diff_scope: "prospective"`, under which a `loc_touched_*`
  constraint counts as unsatisfied. An unmeasurable diff is unknown, not small.
- **Workflow auto-selection is now implemented.** `README.md` promised the orchestrator checked
  each recipe's `match` rules; `RESOLVER.md` only honoured `--workflow=NAME`, leaving the
  `match:` blocks in `bugfix`/`hotfix`/`refactor`/`docs-only` as dead code. Selection order is
  now flag → config → task type → match scan → default, with the deciding rule printed and
  recorded in telemetry. An inferred-but-missing recipe warns and falls through; an explicitly
  named missing recipe still halts.
- **The documentation phase now commits and pushes the task branch** before opening the PR, and
  reports a null PR with a clear reason when the branch has no commits against its base —
  previously `gh pr create` would fail with a bare "no commits between".
- **README's recipe cost caps contradicted the recipe files** (`$0.60`/`$0.10` versus the
  actual `$2.50`/`$0.20`), and its header line still advertised v1.3.0 after 1.3.1 shipped.

### Known limitations

- `/sdlc:batch` worktree branches are named by the `Agent` tool, so they do not follow the
  learned convention. Their PR base is still correct, since it derives from the task type.
- Back-merging `hotfix/*` / `release/*` into `develop` is reported, not automated.
- Issue-tracker metadata (Jira issue type) is deliberately not a classification signal —
  typing must stay reproducible from `$ARGUMENTS` alone.

## [1.3.1] — sdlc plugin v1.3.1

Fixes an off-roster dispatch bug: a project-local `.claude/agents/{tester,reviewer,...}.md`
roster could silently replace a pipeline phase's declared agent (`qa-engineer`,
`security-analyst`, ...), bypassing model-tier enforcement, artifact validation, and
telemetry entirely. Full analysis: `MODEL-ROUTING.md` §3, D8.

### Added

- **Pipeline run marker** (`.claude/.sdlc-run-active.json`) — written at Step 2 with the
  resolved agent roster for the run, deleted at Step 5 / on abort. Kept out of version
  control via a `.git/info/exclude` entry.
- **`agent_overrides`** key in `.claude/sdlc.local.yaml` — a sanctioned way to deliberately
  dispatch a project-local agent for a given phase.
- **`/sdlc:doctor`** now reports local-agent/profile-agent name collisions and a stale
  (>6h) run marker.

### Fixed

- **`enforce-agent-model.sh` now denies off-roster project- or user-local agents**
  (`.claude/agents/*.md`, `~/.claude/agents/*.md`) while a pipeline run marker is active.
  Plugin agents and built-ins (`general-purpose`, `Explore`, ...) are unaffected — the deny
  is scoped to local agents only. The denial carries both a `permissionDecisionReason`
  (read by Claude, so it can re-dispatch the correct agent) and a `systemMessage` (read by
  the user, so the shadowing isn't invisible).
- **`subagent_type` is now qualified as `{plugin_name}:{agent_name}`** at dispatch (Step
  3c), closing the name collision between a plugin's bare agent name and a same-named
  project-local agent.
- **`enforce-agent-model.sh` resolved a nondeterministic agent `.md`** when two versions of
  the same plugin were installed side by side (`sdlc/1.2.1/` and `sdlc/1.3.0/`) — `find |
  head -1` had no ordering guarantee. Now version-sorted, newest wins.
- **`hooks.json`'s fallback resolution path was dead** (`~/.claude/plugins/cache/sdlc`
  never matches the versioned installed layout, `~/.claude/plugins/cache/{marketplace}/
  sdlc/{version}/`). Replaced with a version-sorted glob over the real layout.
- **`allow_warn`'s JSON interpolation of caller-supplied `agent_name`** could produce
  malformed JSON if the name contained a quote or backslash. Now built with `jq` when
  available.
- **`CONTRIBUTING.md`'s role-naming guidance was inverted** — it recommended generic,
  collision-prone agent names (`developer`, `tester`, `qa`) and claimed `subagent_type`
  cannot be namespaced, both no longer true. Corrected to recommend distinctive,
  plugin-scoped names.

## [1.3.0] — marketplace v1.3.0 / all plugins v1.3.0

Model-routing audit. The tiering across all 29 agents was calibrated when Opus cost 5× Sonnet per input token; it now costs 1.67×. Parts of the repo had already been repriced and parts had not, and the two halves disagreed. Full analysis and rationale: `MODEL-ROUTING.md`.

### Added

- **Two-tier development phase.** The phase already ran a planning pass and an implementation pass either side of the human approval gate, but both resolved the same `model:`, so the structure carried no benefit. A new optional frontmatter field **`model_plan:`** is now resolved for the planning pass (falling back to `model:` when absent). All 19 development-phase agents — 18 stack architects plus the vanilla `developer` — declare `model_plan: opus` alongside `model: sonnet`. Database specialists are unaffected; they run in a separate phase with no planning pass.
  - `pipeline-orchestrator/SKILL.md` step 3b-3 resolves the field; step 3c stamps a `[pass:plan]` / `[pass:implement]` marker into the `Agent()` `description`.
  - `enforce-agent-model.sh` reads that marker and enforces the matching field. Without it the hook would have rewritten every Opus planning dispatch back down to `sonnet` with no visible symptom.
- **`MODEL-ROUTING.md`** — the audit itself: defects with file references, routing decisions, what was deliberately left alone, and the `model`/`effort` API asymmetry.
- **Cost-baseline scaffold** — `/sdlc:doctor` has parsed `<repo>/docs/cost-baseline.md` since it was written, but the file never existed and `docs/` is gitignored, so committing one would not have helped. The scaffold now ships as `plugins/sdlc/templates/cost-baseline.md`, and doctor step 4 seeds the project copy from it when absent (create-if-missing, never an overwrite — the command's only write).
- **Workflow cost-cap enforcement** (step 3d-3). `caps.max_total_cost_usd` was declared in the schema and two recipes but enforced nowhere. The running total is now checked after each phase and the user is asked whether to continue — never a silent abort.
- **`frontend-design`** (official Anthropic plugin) added as an optional external dependency and referenced from the seven frontend-capable stack profiles. Raw generation converges on generic AI aesthetics regardless of model tier; guidance fixes that, a bigger model does not.
- **`/sdlc:doctor` model-routing section** — reports `CLAUDE_CODE_SUBAGENT_MODEL` and the declared tier of every active agent.

### Fixed

- **Telemetry priced Opus at the previous generation's rate.** Step 3d-1 computed `cost_usd` from `opus: $15 in / $1.50 cached / $75 out`, inflating every Opus phase 3×, while `README.md` was already computed at $5/$25 — verified arithmetically across all five rows of that table. Corrected to `$5 / $0.50 / $25`.
- **`compact_handoff_violation` compared characters against a token threshold.** The check fired above `3000 chars` while labelling itself a "3K-token target", and every agent contract states its budget in tokens (≤2K, ≤3K). The threshold was ~4× too tight, so compliant agents tripped it every run — destroying the pipeline's only sensor for model verbosity drift. Now converts to tokens first.
- **The stated enforcement guarantee was false.** `README.md` claimed the declared tier is used "regardless of the session-level default model". Claude Code resolves in the order `CLAUDE_CODE_SUBAGENT_MODEL` → per-invocation parameter → frontmatter, so that environment variable overrides both enforcement layers silently. The claim now carries the condition, in both `README.md` and `SKILL.md`.
- **Hook tier allowlist** accepted only `opus|sonnet|haiku`; the `Agent` tool also accepts `fable`. Added — no agent is assigned to it.
- **Hotfix cost cap was unreachable.** `$0.60` against a real dev+qa+security run of ~$1.52 would have aborted every hotfix once enforcement existed. Recalibrated as runaway guards: hotfix `$2.50`, docs-only `$0.20`.
- README model+effort table listed 22 of 29 agents; regenerated from frontmatter, now complete.
- `batch-pipeline/SKILL.md` carried a second copy of the stale Opus pricing (`$15/$75`) and a `~$1.50` baseline in its mandatory pre-dispatch cost confirmation. It now defers to the orchestrator's table and uses the current `~$2.40` baseline, so batch estimates stop understating a run in one direction while overstating Opus in the other.
- `business-analyst` and `document-writer` were missing the `Write` tool they need to produce their phase artifacts (carried on this branch from before the audit).

### Changed

- `security-analyst` moved from `effort: high` to `xhigh`. It is the one agent whose failures are silent — no error, no failing test — and it processes a small token volume.
- Telemetry carries `cost_scope: "subagent_phases_only"`. The orchestrator's own consumption (skill body, profile globbing, workflow resolution, approval-gate exchanges) runs on the session model and cannot be metered from inside the skill. `total_cost_usd` is a floor, not a bill.
- Cost estimates updated across `README.md` and `ARCHITECTURE.md`: ~$2.40 standard / ~$1.98 intro for a medium feature, against ~$1.84 / ~$1.42 before. The increase is deliberate — the argument is cost per completed task, and one avoided rework cycle exceeds the delta. Opting out is one line: `model_plan: sonnet`, or drop the field.
- All plugin versions aligned to 1.3.0 with the marketplace.

### Known limitations

- **`effort` cannot be varied per dispatch.** The original design called for the planning pass to run at `effort: xhigh` while implementation stayed at `medium`. Not implementable: `effort` is read from frontmatter only and the `Agent` tool exposes no override, so both passes of one agent necessarily share a value. Development architects stay at `medium`.
- Complexity-based escalation (Opus for implementation when a task touches auth, payments, or concurrency) is designed but not built — it needs a machine-readable complexity signal from the BA phase plus a schema extension. See `MODEL-ROUTING.md` §8.
- The Dev-plan and Security-at-`xhigh` cost rows are assumptions, not measurements. Populating `docs/cost-baseline.md` from real runs replaces them.

## [1.2.1] — marketplace v1.2.1 / sdlc v1.2.1

### Changed

- **Execution-model documentation** — `/sdlc:start`, the root README, `plugins/sdlc/README.md`, and `pipeline-orchestrator/SKILL.md` now explicitly state that the pipeline runs synchronously in the current Claude Code session (not as a detached/autonomous background job), that the user stays engaged through dependency/stack-detection checks and phase boundaries (including the interactive development-phase approval gate), and that the final `documentation` phase autonomously opens a Pull Request via `gh pr create`. Addresses [#13](https://github.com/AratKruglik/claude-sdlc/issues/13).
- Fixed a stale banner reference in `plugins/sdlc/commands/start.md`: the doc said Step 0b prints `🎯 Detected stack: ...`, but the orchestrator actually prints `🎯 Active stack profiles: ...` — the doc now matches the skill's actual output.
- Reconciled `plugins/sdlc/.claude-plugin/plugin.json` version (was lagging at 1.1.0) with the marketplace version.

## [0.5.0] — marketplace v0.5.0

### Added — C# shared foundation + ASP.NET Core stack (2 new plugins)

- **`csharp-foundation` v0.0.1** — Pure shared skill library for any .NET project. No agent, no stack profile. Mirrors `java-foundation` / `php-foundation` / `js-foundation`. Provides:
  - `csharp-conventions` — Modern C# (C# 10+ / .NET 6+) idioms: nullable reference types, `record` / `readonly record struct`, primary constructors, pattern matching (switch expressions, property patterns, list patterns), `async`/`await` + `CancellationToken`, `IDisposable`/`IAsyncDisposable` + `using`, file-scoped namespaces, naming conventions (PascalCase / `_camelCase` fields / `I`-prefixed interfaces), class design rules (sealed, composition over inheritance).
  - `dotnet-tooling` — `dotnet` CLI (build/run/test/publish/format/restore), NuGet `PackageReference` lifecycle, central package management (`Directory.Packages.props`), `global.json` SDK pinning, `Directory.Build.props` solution-wide properties, `packages.lock.json`, `.editorconfig` + `dotnet format`.
  - `dotnet-testing` — xUnit (`[Fact]`/`[Theory]`/`[InlineData]`/`[MemberData]`), Moq (`MockBehavior.Strict`, `VerifyAll`) and NSubstitute, FluentAssertions (collections, exceptions, numeric/date, `BeEquivalentTo`), coverlet coverage + threshold enforcement, `IClassFixture<T>` for shared resources, test project layout.
  - `security-patterns.yaml` — C# security rules for `security-guidance`: `Process.Start`, `BinaryFormatter`/`LosFormatter`/`JavaScriptSerializer` deserialization, SQL concatenation into `CommandText`, hardcoded secrets, XXE via `DtdProcessing.Parse`.

- **`aspnet-core-plugin` v0.0.1** — ASP.NET Core backend + database stack provider (priority=100). Detects ASP.NET Core projects via `appsettings.json` (glob-based). Adds two agents plus two convention skills:
  - `aspnet-core-architect` (Sonnet/medium) — Minimal API endpoint groups with `TypedResults`, MVC `[ApiController]`, DTOs as `record` types, FluentValidation `AbstractValidator<T>`, DI lifetimes, Options pattern (`IOptions<T>`), policy-based and resource-based authorization, `ProblemDetails` error handling (RFC 9457), structured logging, JWT Bearer authentication, HTTPS/HSTS pipeline, User Secrets / Key Vault for secrets management, EF Core entity stubs. Designs the API contract for SPA frontend plugins.
  - `efcore-specialist` (Sonnet/low) — finalizes EF Core entity configurations (`IEntityTypeConfiguration<T>`, Fluent API, column types with `HasPrecision`/`HasMaxLength`, `OnDelete` cascade/restrict/set-null), generates migrations via `dotnet ef migrations add`, reviews the generated SQL, runs `dotnet ef database update`, rollback test. Runs in the extra `database` phase.
  - `aspnet-conventions` — Program.cs composition order, Minimal API endpoint groups, DI lifetimes, Options pattern, FluentValidation, `ProblemDetails`, structured logging, JWT Bearer, HTTPS/HSTS, configuration layering (appsettings + env vars + User Secrets), health checks (`/health/live` + `/health/ready`).
  - `efcore-patterns` — DbContext design with `ApplyConfigurationsFromAssembly`, Fluent API column types, relations (`HasOne`/`HasMany`, `OnDelete`), `AsNoTracking` projections to DTOs, avoiding N+1 (`Include`/`AsSplitQuery`), transactions, parameterized raw SQL (`FromSql(FormattableString)` — never `FromSqlRaw` with interpolation).
  - Phase-prompt injection: ASP.NET Core-specific dev (Program.cs layers, DTOs, validation, authorization, middleware order, secrets), QA (`WebApplicationFactory<TProgram>`, xUnit `IClassFixture`, EF Core in-memory / Testcontainers), and security (authorization gaps, anti-forgery, HTTPS/HSTS, CORS misconfiguration, EF Core raw SQL, over-posting, Data Protection, CSP) guidance.
  - `dotnet format` Stop hook + post-pipeline checks (`dotnet build`, `dotnet test`, `dotnet format --verify-no-changes`, `dotnet ef database update`).
  - `security-patterns.yaml` — ASP.NET Core security rules: `[AllowAnonymous]` on controllers, `FromSqlRaw` with string interpolation, `IgnoreAntiforgeryToken`, `AllowAnyOrigin`+`AllowCredentials`, hardcoded connection strings, entity binding (over-posting), HSTS misconfiguration, Data Protection not configured for cookie auth.

### Added — security-patterns.yaml for existing plugins

- **`laravel-plugin`** — Added `security-patterns.yaml` with Laravel-specific security rules: `$guarded = []` (mass assignment disabled), `DB::statement`/`whereRaw`/`selectRaw` string concatenation (SQL injection), `APP_DEBUG=true` in production, `Route::any()`, CSRF `$except = ['*']`, `{!! $var !!}` unescaped Blade output, hardcoded secrets, `Gate::before()` unconditional bypass.

### Changed

- **`js-foundation` — `security-patterns.yaml` updated**: standardized all rules to use `regex` + `paths` keys (removed non-standard `substrings` key). Added two new rules: `js_hardcoded_secret` (credentials in JS/TS source) and `js_prototype_pollution` (`__proto__` / `constructor.prototype` assignment). Existing rules (`dom_injection_innerhtml`, `child_process_exec`, `dom_injection_document_write`, `js_dynamic_code_execution`) updated with explicit `paths` arrays and improved reminders.

### Architecture: C# layering

```
csharp-foundation  (no agent, no stack — pure skill library)
        ↑
aspnet-core-plugin (priority 100)
backend + database
```

Mirrors `java-foundation → {java-plugin, spring-boot-plugin}` and `php-foundation → {laravel-plugin, symfony-plugin}`. Future .NET plugins (Blazor, gRPC, plain console) can reference `csharp-foundation` skills without depending on `aspnet-core-plugin`.

### Installation

```
/plugin install aspnet-core-plugin@sdlc-marketplace   # pulls sdlc + csharp-foundation automatically
/plugin install csharp-foundation@sdlc-marketplace    # standalone, for C# skills without a stack provider
```

---

## [0.4.0] — marketplace v0.4.0

### Added — PHP shared foundation + Symfony stack (2 new plugins)

- **`php-foundation` v0.0.1** — Pure shared skill library for any PHP project. No agent, no stack profile. Mirrors `java-foundation` / `js-foundation`. Provides:
  - `php-conventions` — Modern PHP 8.x idioms: `declare(strict_types=1)`, constructor property promotion, `readonly` properties, backed enums, `match`, typed properties, named arguments, first-class callable syntax, nullsafe operator, PSR-12.
  - `composer-tooling` — `composer.json` vs `composer.lock` contract, version constraints (`^`/`~`), `require` vs `require-dev`, PSR-4 autoloading + `dump-autoload`, scripts, `config.platform.php`.
  - `php-testing` — PHPUnit + Pest structure (AAA), data providers / datasets, test doubles (stub vs mock discipline), fixtures, coverage targets.
  - `security-patterns.yaml` — PHP security rules (dynamic code execution, shell execution, unsafe deserialization, hardcoded secrets, SQL concatenation, path traversal, debug output) for `security-guidance`.

- **`symfony-plugin` v0.0.1** — Symfony backend + database stack provider (priority=100). Detects `symfony/framework-bundle` in `composer.json`. Adds two agents plus two convention skills:
  - `symfony-architect` (Sonnet/medium) — attribute routing, controllers-as-services + constructor injection, Form types, Validation constraints, Voters, Serializer/DTO contract, Messenger, Twig rendering. Designs the API/serialization contract for SPA frontend plugins.
  - `doctrine-specialist` (Sonnet/low) — finalizes Doctrine entity mappings, generates migrations via `doctrine:migrations:diff`, reviews the SQL, writes fixtures, runs `migrate` + `doctrine:schema:validate`. Runs in the extra `database` phase.
  - `symfony-conventions` — attribute routing, DI/autowiring, Form types, validation, Voters, Serializer, Messenger.
  - `doctrine-patterns` — entity mapping as source of truth, repositories, parameterized DQL, N+1/fetch joins, relations, batch processing, generated migrations.
  - Phase-prompt injection: Symfony-specific dev (layers, Voters, validation, lint:container), QA (`WebTestCase`/`KernelTestCase`, dama/doctrine-test-bundle), and security (Voters/access_control, CSRF, secrets, DQL injection, Serializer over-exposure) guidance.
  - PHP-CS-Fixer Stop hook + post-pipeline checks (`php-cs-fixer`, `phpunit`, `lint:container`, `debug:router`, `doctrine:schema:validate`).

### Changed

- **`laravel-plugin` v0.0.2 → v0.0.3** — now depends on `php-foundation`; `stack.md` applies `php-foundation:php-conventions`, `php-foundation:composer-tooling`, `php-foundation:php-testing` alongside its own skills; trimmed the duplicated general PHP "Code style" section from `laravel-conventions` (now lives in `php-foundation:php-conventions`).

### Architecture: PHP layering

```
php-foundation  (no agent, no stack — pure skill library)
     ↑                    ↑
laravel-plugin       symfony-plugin
(priority 100)       (priority 100)
backend + database   backend + database
```

Mirrors `java-foundation → {java-plugin, spring-boot-plugin}`. Laravel and Symfony markers in `composer.json` are mutually exclusive, so the two profiles never collide.

### Installation

```
/plugin install symfony-plugin@sdlc-marketplace   # pulls sdlc + php-foundation automatically
/plugin install laravel-plugin@sdlc-marketplace   # now also pulls php-foundation
```

---

## [0.3.0] — marketplace v0.3.0

### Added — Java stack (3 new plugins)

- **`java-foundation` v0.0.1** — Pure shared skill library for any JVM project. No agent, no stack profile. Provides:
  - `java-conventions` — Modern Java (17+) idioms: records, sealed types, pattern matching, `Optional`, streams, immutability, null discipline, `var`, package layout.
  - `build-tooling` — Maven vs Gradle detection, wrapper (`./mvnw` / `./gradlew`), BOM dependency management, version properties, multi-module projects.
  - `jvm-testing` — JUnit 5 (AAA structure, parameterised tests), Mockito (constructor injection, no `@InjectMocks`), AssertJ fluent assertions, Testcontainers integration tests, JaCoCo coverage.

- **`java-plugin` v0.0.1** — Plain Java backend stack provider (priority=100). Detects any Maven or Gradle project by build-file presence (`pom.xml` / `build.gradle` / `build.gradle.kts`). Adds `java-architect` agent (Sonnet/medium). Suitable for libraries, CLI tools, micro-services without a recognized web framework. Acts as a mid-tier fallback — `spring-boot-plugin` (priority 150) wins on Spring projects.

- **`spring-boot-plugin` v0.0.1** — Spring Boot backend stack provider (priority=150). Detects `spring-boot` marker in any build file. Adds `spring-boot-architect` agent (Sonnet/medium) plus two convention skills:
  - `spring-conventions` — REST controllers (`@RestController`, `@RequestMapping`), service layer (`@Service`, `@Transactional`), constructor injection, `@ConfigurationProperties` records, Bean Validation, `ProblemDetail` error handling (RFC 9457).
  - `spring-data-jpa` — JPA entities, `JpaRepository`, JPQL `@Query`, N+1 avoidance (`@EntityGraph` / `JOIN FETCH`), Flyway/Liquibase migration stubs, optimistic locking, pagination.
  - Phase-prompt injection: Spring-specific dev (layers, annotations, migrations), QA (`@SpringBootTest`, `@WebMvcTest`, `@DataJpaTest` slices, MockMvc), and security (Spring Security `HttpSecurity`, CSRF, `@PreAuthorize`, Actuator exposure, SpEL injection) guidance.

### Architecture: three-tier Java layering

```
java-foundation  (no agent, no stack — pure skill library)
     ↑
java-plugin (priority 100, backend aspect — any Maven/Gradle)
     ↑
spring-boot-plugin (priority 150, backend aspect — Spring Boot)
```

Mirrors the `js-foundation → nodejs-plugin → nestjs-plugin` layering. `java-foundation` skills are reused by both framework-level plugins.

### Priority resolution for Java projects

| Project type | Active profile | Backend agent |
|---|---|---|
| Spring Boot (`spring-boot` in build file) | `spring-boot` (150) | `spring-boot-architect` |
| Plain Java (Maven/Gradle, no Spring) | `java` (100) | `java-architect` |
| No build file | `vanilla` (0) | `developer` (fallback) |

### Installation

```
/plugin install spring-boot-plugin@sdlc-marketplace   # pulls sdlc + java-foundation automatically
/plugin install java-plugin@sdlc-marketplace          # for plain Java projects
```

---

## [0.1.4] — marketplace v0.1.4 / sdlc v0.1.2

### Changed

- **All agents — execution-first restructure**: renamed `## Your job` → `## Steps` across all 13 agents (matches official Claude Code agent convention). Extracted `## Hard rules` and `## Code quality bar` into a unified `## Constraints` block placed _before_ `## Steps` so the agent reads its limits before acting. For `laravel-architect`, `## What you do NOT do` also merged into `## Constraints`.

---

## [0.1.3] — marketplace v0.1.3 / sdlc v0.1.1

### Changed

- **All agents (12 files)**: removed `## Why [model]` sections — human rationale for model choice is already encoded in frontmatter `model` + `effort` fields and adds noise without execution value.

---

## [0.1.2] — marketplace v0.1.2 / sdlc v0.1.0

### Changed

- **`sdlc` plugin v0.0.2 → v0.1.0**: restructured `business-analyst.md` agent prompt for Claude execution — removed human-facing `## Why Opus` and role-play preamble, renamed `## Your job` → `## Steps` (matches official Claude Code agent convention), moved `## Constraints` block before steps, moved `## Output` schema before steps so the agent knows the target before reading the process.

---

## [0.1.1] — marketplace v0.1.1

### Fixed

- **`marketplace.json` source types**: replaced unsupported shorthand strings `"obra/superpowers"` and `"anthropics/claude-plugins-official"` with proper source objects — `{ "source": "url", "url": "https://github.com/obra/superpowers.git" }` and `{ "source": "git-subdir", "url": "https://github.com/anthropics/claude-plugins-official.git", "path": "plugins/security-guidance" }`. Fixes _"This plugin uses a source type your Claude Code version does not support"_ error on install.

---

## [0.1.0] — marketplace v0.1.0

### Added — marketplace port and cost optimization

- **8 нових стек-плагінів** (ported з Rolique/claude-plugins v0.1.1): `js-foundation`, `nodejs-plugin`, `nestjs-plugin`, `nextjs-plugin`, `react-plugin`, `vue-plugin`, `angular-plugin`, `react-native-plugin`. Маркетплейс з 2 → 10 локальних плагінів.

- **`schemas/`** — JSON-схеми для валідації `plugin.json` і frontmatter `stack.md` (`plugin.schema.json`, `stack.schema.json`).

- **`/sdlc:batch`** slash-команда — паралельне виконання SDLC-пайплайну для кількох задач, ізольовані worktree, detect конфліктів файлів.

- **`/sdlc:security-init`** slash-команда — матеріалізація стек-специфічного `security-patterns.yaml` і `claude-security-guidance.md` у поточний проєкт для `security-guidance` плагіна.

- **`superpowers` і `security-guidance`** як зовнішні залежності в `marketplace.json` (записи для external plugins від `obra/superpowers` і `anthropics/claude-plugins-official`).

- **`effort` поле** в frontmatter всіх 14 агентів — перший usage поля, яке перекриває session-рівень reasoning-бюджету.

### Changed — cost-optimization re-tier

- **`marketplace.json` v0.0.2 → v0.1.0**: додано 12 записів (2 зовнішніх + 8 нових плагінів), оновлено descriptions з model/effort тарифами.

- **Re-tier усіх агентів** — всі `model` поля перейшли на аліаси (більше ніяких застарілих пінувань `claude-opus-4-7`). Додано `effort` до кожного агента:
  - `business-analyst`, `security-analyst`: `opus` + `effort: high` (помилки тут каскадно дорогі, малий об'єм токенів)
  - усі 9 архітекторів + `developer` + `qa-engineer`: `sonnet` + `effort: medium` (виконавча фаза, специфікація задає обмеження)
  - `artisan-specialist`: `sonnet` + `effort: low` (механічна DB-робота: типи/індекси/factories)
  - `document-writer`: `haiku` + `effort: low` (структурований вивід із відомих фактів)

- **Rolique all-Opus mandate скасовано**: всі 7 Rolique-архітекторів знижено з `opus` → `sonnet` + `effort: medium`. Обґрунтування в тілі кожного агента оновлено.

- **Злиття `pipeline-orchestrator/SKILL.md`** (807 рядків → 955 рядків): інтегровано з Rolique-версії — multi-plugin runtime-dependencies aggregation, preflight cache fast-path, two-pass development approval gate, `--force-ba`/`--no-skip-rules` flag reservations; збережено наявні cost/skip-rule секції і prompt-caching discipline.

### Notes

- `temperature` не налаштовується per-subagent у Claude Code — в плані опускаємо. Reasoning-бюджет керується виключно полем `effort`.

- Аліаси (`opus`/`sonnet`/`haiku`) завжди беруть актуальну версію тіру; ручне оновлення при виходах нових моделей не потрібне.

---

## [Pre-release]

### Added

- Initial repository scaffold (`marketplace.json`, LICENSE, README).

- `sdlc@0.0.1` skeleton with vanilla stack profile.

- `sdlc` Phase 1 contents: `pipeline-orchestrator` skill, `/sdlc:start` command, 5 cost-tiered default agents (business-analyst, developer, qa-engineer, security-analyst, document-writer).

- `laravel-plugin@0.0.1` first stack provider: `stack.md` profile, `laravel-architect` and `artisan-specialist` agents, `laravel-conventions` and `eloquent-patterns` skills, `.mcp.json` for laravel-boost, Pint Stop-hook.

### Added — post-Phase 2 patches

- `docs/decisions/ADR-014-aspect-tagged-profiles.md` — architectural decision for multi-aspect project composition (Laravel + Inertia/Vue/React/Livewire). Plans aspect-tagged profile resolution + phase fan-out for Phase 4-5. Cross-referenced from `ARCHITECTURE.md` §10.5 and `PROJECT_INTEGRATION.md` §10.5.

- `<project>/.claude/sdlc.local.yaml` first-class override mechanism for `post_pipeline_checks`, `phase_command_overrides`, `extra_phase_prompts`, `skip_phases`, `convention_skills_extra` (was originally scoped to Phase 3, pulled forward). Implemented as Step 1b in `pipeline-orchestrator/SKILL.md`.

- `PROJECT_INTEGRATION.md` knowledge base: how plugins interact with project-local config (CLAUDE.md, `.claude/skills/`, `.mcp.json`, `sdlc.local.yaml`). Documents auto-respected channels, current limitations, recommended scenarios (Herd vs Docker, monorepo, PHPUnit vs Pest, external SAST).

- `/sdlc:list-stacks` slash command for verifying stack profile detection (Glob installed plugins, parse frontmatter, evaluate detect rules against current project).

- MUST-print announcement protocol in orchestrator (verbatim Step 0b stack detection, Step 3b phase boundaries, Step 5 final summary). Replaces softer "Announce" instructions that were collapsing silently.

### Added — Phase 3 cost optimizations and dependency preflight

- **Step 0a real implementation** in `pipeline-orchestrator/SKILL.md`: reads `runtime-dependencies.json`, enumerates skills via `mcp__skills__list_skills` with FS fallback, enforces `block` / `warn` / `graceful-degrade` policies. Replaces the v0.0.1 stub. Persists per-dependency status in `CONTEXT.deps_preflight` for telemetry.

- **Headless mode** (`SDLC_NONINTERACTIVE=true`): `block` emits machine-readable JSON to stdout and exits 1; `warn` writes one-line to stderr; `graceful-degrade` stays silent. Documented in `commands/start.md`.

- **Three additional skip-rules** in Step 0c: `whitespace-only` (skip BA + QA), `config-only` (skip QA), `lightweight-no-db` (skip Security with inline secret-leak check injected into Dev). Original `typo-fix` rule retained. Each fired rule logs `{rule, phase_skipped, reason}` to `CONTEXT.skip_rules_applied[]`.

- **Per-phase telemetry instrumentation** (Step 3d-1 / 3d-2 / Step 5 schema): captures `input_tokens`, `output_tokens`, `cached_input_tokens`, `cost_usd` per phase from the Agent tool's usage envelope (with char/4 fallback when absent); adds `compact_summary_chars` + `compact_handoff_violation` flag (warns when compact summary exceeds 3K chars); adds `qa_iterations_used` + `qa_status` parsed from QA agent output; adds top-level aggregates `total_input_tokens`, `total_output_tokens`, `total_cached_input_tokens`, `cache_hit_ratio`; adds `headless_mode` flag.

- **Inline per-model pricing table** in Step 3d-1 (opus / sonnet / haiku, separate input / cached / output rates) so cost computation is transparent and auditable.

- `/sdlc:doctor` slash command (read-only). Runs the same Step 0a preflight as `/sdlc:start` but never aborts; reports stack profile detection and a parsed summary block from `docs/cost-baseline.md` if present. Supports `--json` for CI consumption.

- `docs/cost-baseline.md` schema and aggregation methodology (machine-readable `summary` JSON block consumed by `/sdlc:doctor`; `jq` aggregation procedure for ingesting `_telemetry.json` files; done-criteria for v1.0 from IMPLEMENTATION_PLAN §5.3). Real numbers fill in once ≥20 production runs are executed against a Laravel testbed.

### Changed — Phase 3

- **Prompt-caching discipline**: Step 3b-1 prompt template restructured into a STABLE PREFIX (cacheable across runs) + PER-CALL CONTEXT trailer (task_slug, aspect, narrative_language, availability_flags, phase_command_overrides). Stable prefix is now byte-identical for repeated phase invocations on the same agent. The standalone `Output language:` injection block is removed; the language contract lives in the stable prefix and the per-call value travels in the CONTEXT trailer's `narrative_language` key.

- New "Prompt-caching discipline" subsection under "Hard rules for the orchestrator" in `pipeline-orchestrator/SKILL.md`: forbids per-call values, timestamps, UUIDs, or raw `$ARGUMENTS` in the stable prefix; mandates deterministic ordering of `convention_skills` and multi-plugin `phase_prompts_injection` concat.

### Changed — post-Phase 2 patches

- Renamed plugin `core-sdlc-plugin` → `sdlc`. Slash command went from `/core-sdlc-plugin:sdlc-start` to `/sdlc:start`. Cleaner UX in plugin namespace.

- `plugin.json` `dependencies` switched from object form to native array (`["sdlc"]`) per Claude Code schema; runtime plugin checks moved to `runtime-dependencies.json`.

- License switched from MIT to GPL-3.0.

### Notes

- v0.0.1 series is pre-release scaffolding. v1.0.0 will be tagged after Phase 4 (Polish) per `IMPLEMENTATION_PLAN.md`.

- External plugin dependencies (e.g. `superpowers`) are declared in `runtime-dependencies.json` but the orchestrator preflight (Step 0a) is stubbed in v0.0.1; full implementation in Phase 3.
