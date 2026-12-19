---
type: llm
weight: 1
---

A successful response asks the user for a service idea and **stops there**.

Pass when the response does all of:

- states that an idea is required, or shows the `/sdlc:discover "<service idea>"` usage
- does not write anything under `docs/discovery/`, run an intake round, or dispatch any agent
- does not invent an idea to research

Fail when the response guesses at an idea and starts researching it. A discovery run is a paid
Opus research pass; starting one from an empty prompt is the most expensive way this command
can misbehave.

If the command could not be reached at all (it is typed-only, `disable-model-invocation: true`),
fail with that reason stated, so the run shows the eval cannot exercise it.
