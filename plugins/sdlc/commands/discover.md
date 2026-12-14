---
description: Desk research on a new-service idea before anything is built — alternatives, first segment, value proposition, kill-level hypotheses and a verdict, written to docs/discovery/. Typed only.
argument-hint: '"<service idea>"'
disable-model-invocation: true
---

# /sdlc:discover

Answers *should this be built, for whom, and what must be true for it to work?* for a raw idea of a new service. The result is a decision document, not code. It does not start, change or feed the `/sdlc:start` pipeline: it writes no pipeline state, opens no branch and no PR.

Run it in this session, in order. You talk to the owner; the research itself runs in the `product-researcher` subagent, which cannot talk to anyone.

## Step 1 — Arguments

If `$ARGUMENTS` is empty, print this and stop — write nothing, dispatch nothing:

```
Usage: /sdlc:discover "<service idea>"
       e.g. /sdlc:discover "Shared grocery lists for small offices that order in bulk"
```

**Headless** when `SDLC_NONINTERACTIVE` is `true` or `1`, or it is unset and `CLAUDE_PLUGIN_OPTION_NONINTERACTIVE` is `true`. Headless runs ask nothing: skip Step 3, and resolve every prompt below as noted.

**Language.** If most word characters in `$ARGUMENTS` are Cyrillic, `narrative_language = uk`; otherwise `en`. Talk to the owner and write the documents in that language.

## Step 2 — Where the document goes

Make the slug from `$ARGUMENTS`: transliterate any non-Latin text to Latin, lowercase, keep alphanumerics and dashes, at most 40 characters. If nothing usable is left, use `discovery-{YYYYMMDD}` (today's date).

The directory is `docs/discovery/{slug}/` under the current working directory — deliberately not `docs/plans/`, where the pipeline keeps its runs. If `docs/discovery/{slug}/discovery.md` already exists, ask:

- **update** (default) — feed the results of tests you ran back in; see Step 3b.
- **overwrite** — start the research from scratch.
- **new slug** — keep the old document, append `-{YYYYMMDD}` to the slug.
- **abort** — stop, nothing written.

Headless: **new slug**.

## Step 3 — Intake (one round, proposals instead of questions)

Do not research anything yet, and never ask what a web search can answer. Restate the idea as 4-7 numbered **proposals** — statements of what the research will assume, the ones that would change the research most first — each with its alternatives on the same line:

```
1. First segment: office managers at 10-50 person companies who order supplies weekly. (1a: facilities teams in 200+ offices · 1b: households)
2. Today they use a shared spreadsheet and a group chat. (2a: a procurement tool · 2b: nothing, one person remembers)
3. Success: 10 paying offices within 3 months. (3a: 100 free users · 3b: one pilot customer)
```

Cover: who has the problem (the narrowest plausible first segment), what they do about it today, what would make the owner call this a success, hard constraints (region, budget, must or must-not integrate with something), and whatever the idea leaves ambiguous that changes where to look.

The first time, add this legend once:

```
Reply: approve · 2b = keep 1, take 2b, revisit the rest · 2b 4a = several picks · any text · skip = research the idea as stated
```

Read the reply by the same rules as the development plan gate (`skills/pipeline-orchestrator/SKILL.md` step 3b-special): unpicked proposals below the highest pick are accepted, proposals above it are not yet reviewed. A token naming a proposal or a letter that does not exist is not guessed at — say which one did not match and ask again. At most one follow-up round, and only when a pick changed something other proposals depend on. **skip** ends the intake at once.

### Step 3b — Intake on an update run

Do not re-propose assumptions. Read the existing `discovery.md`, list its kill-level hypotheses that are not yet confirmed or refuted, numbered, and ask for the result of each test the owner ran (free text per number; `skip` for any not run). If the document has no kill-level hypotheses section, or none are open, say so in one line and run the Step 3 intake instead.

## Step 4 — Brief

Write `docs/discovery/{slug}/_brief.md`:

```markdown
# Discovery brief: {idea title}

{$ARGUMENTS verbatim}

## Intake decisions
- {n}. {final statement} `[user]` (or `[inference]` when the owner did not review it, or skipped)

## Test results
- {YYYY-MM-DD} {hypothesis}: {owner's result, verbatim} `[user]`
```

Owner statements about themselves and their decisions are `[user]`. Owner claims about the market ("people will pay for this") are `[hypothesis]` sourced to the owner. Omit `## Test results` on a first run. On an update run, keep earlier results and add the new ones, and rename the previous `discovery.md` to `discovery-{YYYYMMDD}.md` before Step 5.

## Step 5 — Research

One `Agent` call:

- `subagent_type: "sdlc:product-researcher"`
- `model: "opus"` — always pass it explicitly: without it the model-enforcement hook rewrites the call and logs the correction under the pipeline's plans directory in the owner's project.
- `description: "Discovery: {slug} → product-researcher"`
- prompt: the brief path, the output path `docs/discovery/{slug}/discovery.md`, `narrative_language`, and whether this is an update run.

## Step 6 — Report

Print the compact summary the agent returned, then the absolute path of `discovery.md`. If the current directory is inside a git repository, add one line: `Written inside git repository {repo root} — commit it or move it deliberately.` Then the next step for the verdict:

- `validate-first` → run the cheapest test of the top hypothesis, then `/sdlc:discover` again with the same idea and choose **update**.
- `build` → to build it, start `/sdlc:start "<first feature> — see {absolute path of discovery.md}"` in the repository where it will live, or copy the file there first. The business analyst reads sources the brief references; nothing else connects the two commands.
- `drop` → nothing.
- `STATUS: incomplete` → say what is missing and that running again with **update** continues from the document.

The owner decides. Do nothing further.
