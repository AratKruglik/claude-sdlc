---
stack: laravel-rust
aspects: [backend]
priority: 100
detect:
  all:
    - file_exists: Cargo.toml
    - file_contains:
        path: Cargo.toml
        pattern: '^\s*laravel-rust\s*[=.]|dependencies\.laravel-rust]|package\s*=\s*"laravel-rust"'
---

# Laravel for Rust Stack Profile (backend)

Registers [Laravel for Rust](https://github.com/laravel/rust) applications with the SDLC pipeline. Auto-detected by a `Cargo.toml` that depends on the `laravel-rust` crate itself — crates whose names only start with `laravel-rust` (`laravel-rust-teams`, `laravel-rust-admin`, …) do not match on their own.

This plugin owns the **backend** aspect: handlers, routes, middleware, models, migrations, validation, authorization, jobs, workflows, events, mail and console commands. There is no separate database phase — `laravel-rust-architect` writes migrations and factories as part of the backend change.

The frontend of a starter-kit application is Inertia + React (`@inertiajs/react` in `package.json`), so `inertia-react-plugin` (priority 175) owns the **frontend** aspect and implements the pages against the props contract this plugin's architect writes. An API-only application has no frontend aspect.

## Project skills take precedence

Laravel for Rust starter-kit applications ship their own agent skills in `.agents/skills/` (the same eight skills this plugin bundles, possibly edited by the team), and a team may add more in `.claude/skills/`. Those are the source of truth for the project; this plugin's copies are the fallback for projects that do not have them.

## Agents per phase

```yaml
business_analysis: business-analyst         # core agent (aspect-agnostic)
development:
  backend: laravel-rust-architect           # owned by this plugin
qa: qa-engineer                             # core agent
security: security-analyst                  # core agent
documentation: document-writer              # core agent
```

## Convention skills to apply

- rust-foundation:rust-conventions
- rust-foundation:cargo-tooling
- rust-foundation:rust-testing
- laravel-rust-plugin:writing-laravel-rust-apps
- laravel-rust-plugin:database-and-models
- laravel-rust-plugin:validation-and-input
- laravel-rust-plugin:auth-and-authorization
- laravel-rust-plugin:queues-and-workflows
- laravel-rust-plugin:testing-laravel-rust-apps
- laravel-rust-plugin:inertia-frontend

`laravel-rust-plugin:upgrading-laravel-rust` is applied only when the task is a framework upgrade.

## Phase prompts injection

For development phase (backend aspect), inject:
> You are working on a **Laravel for Rust** application (`laravel-rust` crate). Never transplant Laravel PHP or other Rust web framework APIs — the framework has its own.
>
> **Project skills first.** Before applying any `laravel-rust-plugin:*` skill, list `.agents/skills/*/SKILL.md` and `.claude/skills/*/SKILL.md` in the project root and `Read` every one that covers Laravel for Rust (Claude Code does not load `.agents/skills/` by itself). Where a project skill and a plugin skill cover the same topic — the same skill name, or the same subject — follow the project skill and the scripts it ships; use the plugin skill only for topics the project skills do not cover. Also follow `AGENTS.md` / `CLAUDE.md` in the project root: the project's architecture rules there override the starter-kit defaults described in the skills.
>
> **Framework docs.** The crate bundles Markdown documentation for the exact installed version. Locate it with the project's own `docs-path` script under `.agents/skills/writing-laravel-rust-apps/scripts/` when it exists, otherwise with the `docs-path.sh` command shown by the `laravel-rust-plugin:writing-laravel-rust-apps` skill, and read the relevant guide before using or changing a framework API.
>
> **Commands.** Run framework commands through the Laravel CLI (`laravel make:migration create_posts_table`, `laravel migrate`, `laravel route:list`); without the CLI, run the application binary with the same arguments (`cargo run -- migrate`). Migrations are forward-only — add a new one, never edit one that has run in a shared environment.
>
> Apply `rust-foundation:rust-conventions` and `rust-foundation:cargo-tooling`: no `unwrap` / `expect` on input, typed errors, no blocking calls inside handlers. Never change the edition, `rust-version`, lint levels, `rustfmt.toml` or `clippy.toml`.
>
> Formatting is hook-driven (`rustfmt` on every `.rs` file you write) and `cargo clippy --all-targets` runs once after you return via the SubagentStop hook — do not run either repo-wide yourself.
>
> If superpowers is available, invoke superpowers:verification-before-completion before returning.

For development phase (frontend aspect), inject:
> The backend is **Laravel for Rust**. Before writing pages, `Read` the project's `.agents/skills/inertia-frontend/SKILL.md` (or the same skill under `.claude/skills/`); when the project has none, apply `laravel-rust-plugin:inertia-frontend`. That skill — not the Laravel PHP conventions — defines the page layout, the `<Form>` / `useForm` usage, flash messages and the verification commands (`npm run types:check`, `npm run check`, `npm run build`). Page props come from `inertia::render("Page", props! { ... })` in the Rust handlers; shared props come from `HandleInertiaRequests::share` in `src/http/middleware/handle_inertia_requests.rs`. Routes are Rust handlers — there is no Ziggy or Wayfinder unless the project's `package.json` installs one.

For qa phase, inject:
> Laravel for Rust testing. Project skills first: `Read` the project's `.agents/skills/testing-laravel-rust-apps/SKILL.md` (or the same skill under `.claude/skills/`) and follow it; fall back to `laravel-rust-plugin:testing-laravel-rust-apps`. Use the framework's HTTP feature tests and subsystem fakes (queue, mail, events, notifications, HTTP client, storage) as documented in `<docs>/testing.md`, and `rust-foundation:rust-testing` for plain Rust units. Run: `cargo test` (filter with `cargo test <name>`). Never point tests at a shared or production database.

For security phase, inject:
> Check Laravel for Rust–specific issues in addition to OWASP Top 10:
> - **Authorization:** every new handler that reads or changes a resource checks a policy or gate (see the auth skill); new routes sit in the same authenticated route group / middleware as their neighbours.
> - **Mass assignment and serialization:** models and Inertia props never expose password hashes, tokens or internal flags — check every `props! { ... }` and JSON response for sensitive columns.
> - **Validation:** every request body, query string and upload is validated through the framework's validated input types before use.
> - **Raw SQL:** any raw query uses bound parameters, never `format!`-built SQL.
> - **CSRF:** state-changing routes stay inside the `web` middleware group.
> - **Secrets:** no credentials in source or committed `.env`; `APP_DEBUG` (or the debug-mode setting) off in production configuration.
> - **`unsafe`, `unwrap` on input, blocking calls in async handlers** — flag every new occurrence.
> - **Dependencies:** review `Cargo.lock` changes; run `cargo audit` if the project uses it.

## Post-pipeline checks

- cargo fmt --check
- cargo clippy --all-targets
- cargo test

These run after the documentation phase. They are advisory — failures are reported but do not retry.
