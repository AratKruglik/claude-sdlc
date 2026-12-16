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

**Language.** If most word characters in `$ARGUMENTS` are Cyrillic, `narrative_language = uk`; otherwise `en`. Talk to the owner and write the documents in that language. Headings and labels stay in English (`## Intake decisions`, `## Test results`, `[user]`, …): the researcher and later runs look for them by name.

## Step 2 — Where the document goes

The directory is `docs/discovery/{slug}/` under the current working directory — deliberately not `docs/plans/`, where the pipeline keeps its runs.

**Find an earlier run first.** `Glob` `docs/discovery/*/_brief.md` and read the first non-empty line after each title: it holds the verbatim idea from that run. If one equals `$ARGUMENTS` exactly, reuse that directory's slug. This, not recomputing the slug, is what makes **update** reachable — a slug derived twice from the same idea can differ.

Otherwise make a new slug from `$ARGUMENTS`: transliterate any non-Latin text to Latin, lowercase, replace every run of characters other than `a-z` and `0-9` with one dash, trim dashes at both ends, cut to at most 40 characters. If nothing usable is left, use `discovery-{YYYYMMDD}` (today's date). If that directory already exists for a different idea, append `-2`, `-3`, … until it is free.

If the slug's `discovery.md` already exists, ask:

- **update** (default) — feed the results of tests you ran back in; see Step 3b.
- **overwrite** — start the research from scratch.
- **new slug** — keep the old document, append `-{YYYYMMDD}` to the slug (then `-2`, … if taken).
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
Reply: approve · 2b = keep 1, take 2b; 3+ are shown again only if 2b changes them · 2b 4a = several picks · any text · skip = research the idea as stated · abort = stop, nothing is researched
```

Read the reply by the same rules as the development plan gate (step 3b-special of the `pipeline-orchestrator` skill): unpicked proposals below the highest pick are accepted, proposals above it are not yet reviewed. A token naming a proposal or a letter that does not exist is not guessed at — say which one did not match and ask again. At most one follow-up round: it shows again only the unreviewed proposals that a pick changed. Unreviewed proposals that no pick changed are researched as stated and recorded as `[inference]`. **skip** ends the intake at once; **abort** stops before anything is written.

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

Owner statements about themselves and their decisions are `[user]`. Owner claims about the market ("people will pay for this") are `[hypothesis]` sourced to the owner. The first non-empty line after the title is `$ARGUMENTS` exactly as typed — Step 2 finds earlier runs by it. Omit `## Test results` on a first run. On an update run, keep the existing brief's intake decisions and earlier results and add the new ones.

**Snapshot before an update or overwrite.** Copy the current `discovery.md` to `discovery-{YYYYMMDD}.md` (if that exists, `discovery-{YYYYMMDD}-2.md`, then `-3`, …) and leave `discovery.md` in place. A run that fails then loses nothing: the old document is still current.

## Step 5 — Research

One `Agent` call:

- `subagent_type: "sdlc:product-researcher"`
- `model: "opus"` — always pass it explicitly: without it the model-enforcement hook rewrites the call and logs the correction under the pipeline's plans directory in the owner's project.
- `description: "Discovery: {slug} → product-researcher"`
- prompt: the brief path, the output path `docs/discovery/{slug}/discovery.md`, `narrative_language`, whether this is an update run, and on an update run the line `Previous document: {snapshot path}`.

## Step 6 — Report

If the agent's reply has no `STATUS:` line, the research did not finish: say so; say that `discovery.md`, if present, may be a partial rewrite marked `INCOMPLETE`, that the previous version is in the snapshot (on an update or overwrite run — name its path), and that the brief with any test results is kept; then stop.

Otherwise print the compact summary the agent returned, the slug, and the absolute path of `discovery.md`, then `To update later, run exactly: /sdlc:discover "{$ARGUMENTS verbatim}"`. If the current directory is inside a git repository, add one line: `Written inside git repository {repo root} — commit it or move it deliberately.` Then the next step for the verdict:

- `validate-first` → run the cheapest test of the top hypothesis, then `/sdlc:discover` again with the same idea and choose **update**.
- `build` → to build it, start `/sdlc:start "<first feature> — see {absolute path of discovery.md}"` in the repository where it will live, or copy the file there first. The business analyst reads sources the brief references; nothing else connects the two commands.
- `drop` → nothing.
- `STATUS: incomplete` → say what is missing and that running again with **update** continues from the document.

The owner decides. Do nothing further.
