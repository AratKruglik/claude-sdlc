# Review rules

Read by automated reviewers (`/code-review`, Code Review on GitHub, the SDLC pipeline's
security-analyst) and by people. Keep it short: every line here is applied to every pull request.

## What counts as Important

<!-- A finding in one of these is never a nit. Write them as outcomes, not as code patterns. -->
- One user can read or change another user's data.
- A secret, token or personal data reaches a log, an error message or the client.
- A migration that cannot be rolled back, or that locks a large table.
- {the failure your team fears most, in one line}

## Evidence

- Every finding names the file and line, and the input or state that breaks it.
- "Could be a problem" without a scenario is not a finding.

## Known bug patterns here

<!-- Things that broke before, with the PR or incident that taught you. -->
- {e.g. money handled as float in `src/billing/` — #123}

## Skip

- Lockfiles, generated code, vendored code, snapshots.
- Formatting a linter or formatter already enforces.

## Limits

- At most five nits per review; past that, drop them.
- At most two review rounds on one pull request without a human; then a person decides.
