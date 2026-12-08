# laravel-rust-plugin

[Laravel for Rust](https://github.com/laravel/rust) stack provider for the [SDLC Marketplace](../../README.md).

## Detection

Active when the project root has a `Cargo.toml` that depends on the `laravel-rust` crate (`laravel-rust = …`, `[dependencies.laravel-rust]`, or a renamed dependency with `package = "laravel-rust"`). Crates that only start with that name — `laravel-rust-teams`, `laravel-rust-admin` — do not activate it on their own.

| Aspect | Owner |
|---|---|
| backend | `laravel-rust-architect` (this plugin, priority 100) |
| frontend | `inertia-react-plugin` (priority 175) when `package.json` has `@inertiajs/react`; none for API-only apps |

There is no separate database phase: the architect writes migrations and factories with the backend change.

## Project skills take precedence

Starter-kit applications ship their own agent skills in `.agents/skills/`, and teams may add more in `.claude/skills/`. Claude Code does not load `.agents/skills/` on its own, so this plugin tells every phase to read them:

1. List `.agents/skills/*/SKILL.md` and `.claude/skills/*/SKILL.md` in the project root.
2. Where a project skill and a `laravel-rust-plugin:*` skill cover the same topic, follow the project skill and its scripts.
3. Use this plugin's skills only for what the project does not cover.
4. `AGENTS.md` / `CLAUDE.md` override the starter-kit defaults.

The rule is written into the development (backend and frontend), QA phase prompts and into `laravel-rust-architect`.

## Agent

| Agent | Model | Role |
|---|---|---|
| `laravel-rust-architect` | Sonnet / medium (Opus for the plan) | Handlers, routes, middleware, models, migrations, validation, policies, jobs, workflows, events; writes the Inertia props contract for the frontend |

## Skills

The eight skills of the official `laravel/rust` starter, unchanged except for the path of the docs lookup script (see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the source commit and the MIT license):

| Skill | Use |
|---|---|
| `writing-laravel-rust-apps` | Any backend code; locates the docs bundled with the installed crate (`scripts/docs-path.sh`, bash + jq) |
| `database-and-models` | Models, relationships, queries, migrations, factories |
| `validation-and-input` | Request bodies, query strings, uploads, custom rules |
| `auth-and-authorization` | Login flows, guards, policies |
| `queues-and-workflows` | Jobs, workflows, events, listeners, scheduling |
| `testing-laravel-rust-apps` | HTTP feature tests, fakes, job and listener tests |
| `inertia-frontend` | Inertia v3 + React pages (read by the frontend phase) |
| `upgrading-laravel-rust` | Framework upgrades only |

Plain Rust conventions come from [`rust-foundation`](../rust-foundation).

To refresh the skills, copy `.agents/skills/` from a newer `laravel/rust` commit, re-apply the script path change (`node .agents/skills/writing-laravel-rust-apps/scripts/docs-path.mjs` → `bash ${CLAUDE_SKILL_DIR}/../writing-laravel-rust-apps/scripts/docs-path.sh`) and update the commit in `THIRD_PARTY_NOTICES.md`.

## Hooks

- **PostToolUse:** `rustfmt --edition <edition from Cargo.toml>` on every edited `.rs` file (`target/` skipped).
- **PreToolUse:** protects `rustfmt.toml`, `.rustfmt.toml`, `clippy.toml`, `.clippy.toml` during a run.
- **SubagentStop:** `cargo clippy --all-targets` once after `laravel-rust-architect`.

All run through `sdlc`'s `run-tool.sh --lang rust` (local toolchain first, then a running Docker Compose service) and need `sdlc` 2.6.0.

## Post-pipeline checks

`cargo fmt --check`, `cargo clippy --all-targets`, `cargo test` — advisory.

## Installation

```
/plugin install laravel-rust-plugin@sdlc-marketplace
/plugin install inertia-react-plugin@sdlc-marketplace   # for the Inertia + React frontend
```

`rust-foundation` and `sdlc` are pulled automatically.
