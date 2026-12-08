---
name: go-tooling
description: |
  Go project tooling: go.mod (module path, go and toolchain directives, require / replace / exclude) and go.sum, adding and updating dependencies with go get and go mod tidy, go.work workspaces, vendoring, go build / run / test / vet, gofmt and goimports, golangci-lint and its config, build tags and go generate. Stack-agnostic — referenced by laravel-go-plugin.

  Use this skill to:
  - Add or update a dependency the way the project already manages them.
  - Run the project's formatter, linter, build and tests the way CI does.

  Do NOT use this skill for:
  - Language idioms — see go-foundation:go-conventions.
  - Testing patterns — see go-foundation:go-testing.
user-invocable: false
paths: ["**/go.mod", "**/go.sum", "**/go.work", "**/.golangci.yml", "**/.golangci.yaml", "**/.golangci.toml"]
---

# Go Tooling

## Read go.mod first

- `module` path — every import of the module's own packages starts with it.
- `go` (minimum language version) and `toolchain` directives. Never change them in a feature change.
- `require`, `replace` (local or forked modules), `exclude`. A `replace` pointing at a local path means a module is developed side by side — do not remove it.
- `go.work` at the root means a multi-module workspace; run commands from the module you change, and check the modules that depend on it.

## Dependencies

- `go get <module>@<version>` to add or move one dependency, then `go mod tidy` to prune and sync `go.sum`. Commit `go.mod` and `go.sum` together.
- Never run a blanket `go get -u ./...` inside a feature change.
- With a `vendor/` directory, run `go mod vendor` after changing dependencies.
- Never add a dependency for a few lines of code the standard library already covers.

## Commands

| Task | Command |
|---|---|
| Build every package | `go build ./...` |
| Run the program / a CLI command | `go run . <args>` |
| Tests | `go test ./...` (`-run <regexp>` to filter, `-race` for concurrent code) |
| Vet | `go vet ./...` |
| Format | `gofmt -w <files>` (`goimports -w` when the project uses it) |
| Lint | `golangci-lint run` when a `.golangci.*` config exists |
| Why is this module here | `go mod why -m <module>` |

## Formatting and linting

- All code is `gofmt`-formatted — there is no style debate. Imports grouped standard library first, then third-party, then the module's own packages, as `goimports` does.
- Fix linter findings in code you touch. `//nolint:<linter> // reason` only on the narrowest line, never file-wide.
- Never edit `.golangci.*` to silence a finding.

## Build tags and generation

- `//go:build` constraints for platform- or integration-specific files; keep the matching `_test.go` constraints in sync.
- `//go:generate` directives run with `go generate ./...`; generated files carry a `// Code generated ... DO NOT EDIT.` header — edit the generator input, never the output.
