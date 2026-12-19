---
description: Write .claude/sdlc-check.sh — one script that runs every post-pipeline check of the active stacks and exits non-zero on any failure — for a pre-push check, a required CI job and cloud sessions. Safe to re-run.
argument-hint: "[--dry-run]"
disable-model-invocation: true
---

# /sdlc:check-init

Writes `.claude/sdlc-check.sh` in the current project. It runs the same commands the pipeline's Step 4 runs (each active stack's `## Post-pipeline checks`, or `post_pipeline_checks` from `.claude/sdlc.local.yaml` when set), runs every one even after a failure, lists what failed and exits 1 if anything did.

One script means a human before a push, CI on every PR and an unattended cloud session all agree on what "done" means, instead of each one remembering its own list.

## Execution (script-first)

Run one Bash call and relay its output:

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/check-init.sh" --repo . [--dry-run]
```

Development checkout fallback: `bash plugins/sdlc/scripts/check-init.sh --repo . --dev-root .`.

## Behaviour

- The file is managed: one that carries the marker line is regenerated, one without it is left alone with a warning. Delete the marker line to take the file over.
- No checks for the project (vanilla stack, or `post_pipeline_checks: []`): nothing is written.
- `--dry-run` prints the script and writes nothing.
- During a pipeline run the file is protected from agent edits, together with `.claude/settings*.json`, `.claude/sdlc.local.yaml` and `.claude/hooks/`, so a check cannot be loosened to make a diff pass (a `chore` run stands the guard down). The guard sees Edit and Write only; `/sandbox` is what stops a shell command from rewriting them.

## After it runs

Tell the user, in one line each:

- Run `bash .claude/sdlc-check.sh` before a push.
- Add it as a CI job on every pull request and make that job required by name in branch protection; a job behind a condition or not required does not gate anything.
- Leave out any check slower than about two minutes; move those to a separate CI job.
- Re-run `/sdlc:check-init` after installing a stack plugin or changing `post_pipeline_checks`.
- For the rest of the review setup, point at the two templates shipped with the plugin: `${CLAUDE_PLUGIN_ROOT}/templates/REVIEW.md` (what counts as Important, evidence, skips, a five-nit cap; the security-analyst applies it when it is in the project root) and `${CLAUDE_PLUGIN_ROOT}/templates/CODEOWNERS` (owners for `.github/`, `.claude/`, acceptance tests and manifests). Copy them only if the user asks.
