---
description: Documentation and a work plan for a feature without writing code — BA specification plus the stack architect's implementation plan, written to docs/plans/. Typed only.
argument-hint: '"<feature description>"'
disable-model-invocation: true
---

# /sdlc:plan

Runs only the thinking half of `/sdlc:start`: the business analyst writes the specification, then the stack's architect writes the implementation plan with its numbered proposals. No source file is changed. It opens no branch, writes no pipeline state (`.claude/.sdlc-run-active.json`), runs no QA, security or documentation phase, and opens no PR.

Run it in this session, in order.

## Step 1 — Arguments

If `$ARGUMENTS` is empty, print this and stop — write nothing, dispatch nothing:

```
Usage: /sdlc:plan "<feature description>"
       e.g. /sdlc:plan "Add subscription billing with Stripe"
```

## Step 2 — Plan the run

One Bash call:

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/run-plan.sh" --repo . --arguments "$ARGUMENTS"
```

Development checkout fallback: `bash plugins/sdlc/scripts/run-plan.sh --repo . --dev-root . --arguments "…"`. From its JSON take only:

- `task_slug`, `narrative_language`, `stack.project_shape`, `deps_preflight`
- `effective_profile.phase_agents.business_analysis` and `effective_profile.phase_agents.development` — a string (one architect) or an object `{aspect: agent}`
- `effective_profile.convention_skills`
- `print_blocks.stack` — print it verbatim

Ignore its git-flow branch proposal, workflow and skip rules: this command creates no branch and always runs the same two steps. If `halts[]` is non-empty, print each and stop. Without `jq` (an `error` field), fall back to `developer` as the architect and derive the slug as orchestrator Step 2 does.

If `docs/plans/{task_slug}/` already exists, ask **overwrite** / **new slug** (append `-2`, `-3`, … until free) / **abort**.

## Step 3 — Brief

Write `docs/plans/{task_slug}/_brief.md` with `$ARGUMENTS` verbatim, as orchestrator Step 2 item 3 does, then this line:

```
Mode: plan only (/sdlc:plan) — no code is written in this run.
```

## Step 4 — Business analysis

One `Agent` call, built exactly as `pipeline-orchestrator/SKILL.md` Step 3b-1 builds it: the `business_analysis` base prompt from that skill's "Base prompts per phase", then the `=== PER-CALL CONTEXT ===` trailer (`branch`/`pr_base_branch`: `none`). Do not copy or paraphrase the base prompt — read it from the skill.

- `subagent_type`: the BA agent, plugin-qualified (`sdlc:business-analyst` unless a profile overrides it)
- `model`: the agent's `model:` frontmatter tier as a short alias (`opus`). Always pass it — without it `enforce-agent-model.sh` rewrites the call.
- `description`: `Plan: {task_slug} → business_analysis`

Print the agent's compact summary.

## Step 5 — Implementation plan

For each development aspect in canonical order `database → backend → frontend → testing` (one dispatch when `phase_agents.development` is a string), sequentially — the frontend plan reads the backend plan's **Contract for frontend**:

- prompt: the `development_plan` base prompt from the skill, `{convention_skills}` filled in, then the per-call trailer with `aspect` and `detailed_output_path: docs/plans/{task_slug}/02-development-plan{-aspect}.md`; `inputs_available` lists `_brief.md`, `01-business-analysis.md` and earlier aspects' plans.
- `subagent_type`: the architect, plugin-qualified
- `model`: the agent's `model_plan:` tier, else its `model:` tier, as a short alias
- `description`: `Plan: {task_slug} — {aspect} [pass:plan] → {agent}` (omit ` — {aspect}` for a single architect). The `[pass:plan]` marker is what makes the model hook keep `model_plan:`; without it the plan runs on the implementation tier.

There is no approval gate: the proposals are the deliverable for the reader to decide on.

## Step 6 — Report

Print, in `narrative_language`:

- each file written, as an absolute path
- the proposals from the architect summaries, numbered as returned
- `Open questions` from the BA summary
- the next step: `/sdlc:start "{$ARGUMENTS verbatim} — see docs/plans/{task_slug}/"`. The business analyst of that run reads sources the brief references; nothing else links the two runs.

If the current directory is inside a git repository, add: `Written inside git repository {repo root} — commit it or move it deliberately.` Do nothing further.
