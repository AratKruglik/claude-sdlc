---
stack: laravel-go
aspects: [backend]
priority: 100
detect:
  all:
    - file_exists: go.mod
    - file_contains:
        path: go.mod
        pattern: 'go\.laravel\.com\s+v'
---

# Laravel for Go Stack Profile (backend)

Registers [Laravel for Go](https://github.com/laravel/go) applications with the SDLC pipeline. Auto-detected by a `go.mod` that requires the `go.laravel.com` module. The framework's own repository (`module go.laravel.com`) does not match — it declares the module rather than requiring it.

This plugin owns the **backend** aspect: handlers, routes, middleware, models, migrations, validation, authorization, jobs, workflows, events, mail and console commands. There is no separate database phase — `laravel-go-architect` writes migrations and factories as part of the backend change.

The frontend of a starter-kit application is Inertia + React (`@inertiajs/react` in `package.json`), so `inertia-react-plugin` (priority 175) owns the **frontend** aspect and implements the pages against the props contract this plugin's architect writes. A Vue frontend (`@inertiajs/vue3`) goes to `inertia-vue-plugin`. An API-only application has no frontend aspect.

## Project skills take precedence

Laravel for Go starter-kit applications ship their own agent skills in `.agents/skills/` (the same eight skills this plugin bundles, possibly edited by the team), and a team may add more in `.claude/skills/`. Those are the source of truth for the project; this plugin's copies are the fallback for projects that do not have them.

## Agents per phase

```yaml
business_analysis: business-analyst         # core agent (aspect-agnostic)
development:
  backend: laravel-go-architect             # owned by this plugin
qa: qa-engineer                             # core agent
security: security-analyst                  # core agent
documentation: document-writer              # core agent
```

## Convention skills to apply

- go-foundation:go-conventions
- go-foundation:go-tooling
- go-foundation:go-testing
- laravel-go-plugin:writing-laravel-go-apps
- laravel-go-plugin:database-and-models
- laravel-go-plugin:validation-and-input
- laravel-go-plugin:auth-and-authorization
- laravel-go-plugin:queues-and-workflows
- laravel-go-plugin:testing-laravel-go-apps
- laravel-go-plugin:inertia-frontend

`laravel-go-plugin:upgrading-laravel-go` is applied only when the task is a framework upgrade.

## Phase prompts injection

For development phase (backend aspect), inject:
> You are working on a **Laravel for Go** application (`go.laravel.com`; the application module is always named `app`, so its packages import as `app/models`, `app/handlers/...`). Never transplant Laravel PHP or other Go web framework APIs — the framework has its own.
>
> **Project skills first.** Before applying any `laravel-go-plugin:*` skill, list `.agents/skills/*/SKILL.md` and `.claude/skills/*/SKILL.md` in the project root and `Read` every one that covers Laravel for Go (Claude Code does not load `.agents/skills/` by itself). Where a project skill and a plugin skill cover the same topic — the same skill name, or the same subject — follow the project skill and the scripts it ships; use the plugin skill only for topics the project skills do not cover. Also follow `AGENTS.md` / `CLAUDE.md` in the project root: the project's architecture rules there override the starter-kit defaults described in the skills.
>
> **Framework docs.** The `go.laravel.com` module bundles Markdown documentation for the exact installed version. Locate it with the project's `.agents/skills/writing-laravel-go-apps/scripts/docs-path.sh` when it exists, otherwise with the `docs-path.sh` command shown by the `laravel-go-plugin:writing-laravel-go-apps` skill, and read the relevant guide before using or changing a framework API.
>
> **Commands.** Run framework commands through the Laravel CLI (`laravel make:migration create_posts_table`, `laravel migrate`, `laravel route:list`); without the CLI, `go run . <command>`. Migrations are forward-only — add a new one, never edit one that has run in a shared environment.
>
> Apply `go-foundation:go-conventions` and `go-foundation:go-tooling`: wrap errors with context, pass `context.Context` through, keep secret model fields tagged `json:"-"`. Never change the `go` / `toolchain` directives or `.golangci.*`.
>
> Formatting is hook-driven (`gofmt` on every `.go` file you write) and `go vet ./...` runs once after you return via the SubagentStop hook — do not run either repo-wide yourself.
>
> If superpowers is available, invoke superpowers:verification-before-completion before returning.

For development phase (frontend aspect), inject:
> The backend is **Laravel for Go**. Before writing pages, `Read` the project's `.agents/skills/inertia-frontend/SKILL.md` (or the same skill under `.claude/skills/`); when the project has none, apply `laravel-go-plugin:inertia-frontend`. That skill — not the Laravel PHP conventions — defines the page layout, the `<Form>` / `useForm` usage, flash messages and the verification commands (`npm run types:check`, `npm run check`, `npm run build`). Page props come from `inertia.Render("Page", inertia.Props{...})` in the Go handlers (fields serialized through their `json` tags); shared props come from the `Share` function of `inertia.Middleware` in `bootstrap/app.go`. Routes are Go handlers — there is no Ziggy or Wayfinder unless the project's `package.json` installs one.

For qa phase, inject:
> Laravel for Go testing. Project skills first: `Read` the project's `.agents/skills/testing-laravel-go-apps/SKILL.md` (or the same skill under `.claude/skills/`) and follow it; fall back to `laravel-go-plugin:testing-laravel-go-apps`. Use the framework's HTTP feature tests and subsystem fakes (queue, mail, events, notifications, HTTP client, storage) as documented in `<docs>/testing.md`, and `go-foundation:go-testing` for plain Go units. Run: `go test ./...` (filter with `-run`; add `-race` for concurrent code). Never point tests at a shared or production database.

For security phase, inject:
> Check Laravel for Go–specific issues in addition to OWASP Top 10:
> - **Authorization:** every new handler that reads or changes a resource checks a policy or gate (see the auth skill); new routes sit in the same authenticated route group / middleware as their neighbours.
> - **Serialization:** secret model fields (`Password`, `RememberToken`, tokens) keep `json:"-"`; no sensitive field reaches `inertia.Props` or a JSON response.
> - **Validation:** every request body, query string and upload is validated through the framework's input structs and rules before use.
> - **Raw SQL:** any raw query uses placeholders with bound arguments, never `fmt.Sprintf`-built SQL.
> - **CSRF:** state-changing routes stay inside the `web` middleware group.
> - **Secrets:** no credentials in source or committed `.env`; debug mode off in production configuration.
> - **Goroutines** started from handlers are tied to a context and cannot leak; `InsecureSkipVerify` never set outside tests.
> - **Dependencies:** review `go.mod` / `go.sum` changes; run `govulncheck ./...` if the project uses it.

## Post-pipeline checks

- sh -c 'test -z "$(gofmt -l .)"'
- go vet ./...
- go test ./...

These run after the documentation phase. They are advisory — failures are reported but do not retry.
