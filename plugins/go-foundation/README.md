# go-foundation

Shared Go foundation skills for the [SDLC Marketplace](../../README.md).

This is a **pure skill library** — no agent, no stack profile. It ships stack-agnostic Go conventions referenced by every Go plugin in the marketplace (today: `laravel-go-plugin`).

## Skills

| Skill | Description |
|---|---|
| `go-foundation:go-conventions` | Errors as values (`%w` wrapping, `errors.Is` / `errors.As`, sentinel and typed errors), `context.Context` first, small interfaces declared by the consumer, goroutines and channels without leaks, zero values, package layout and naming |
| `go-foundation:go-tooling` | `go.mod` / `go.sum`, `go get` and `go mod tidy`, `go work`, `gofmt` / `goimports`, `go vet`, `golangci-lint`, build tags, `go generate` |
| `go-foundation:go-testing` | Table-driven tests with `t.Run`, `t.Helper`, `t.Cleanup`, `httptest`, fakes behind interfaces, `-race`, `-run` filtering, coverage |

## Dependencies

- [`sdlc`](../sdlc) — core pipeline (auto-pulled on install)

## Installation

This plugin is pulled automatically as a dependency of `laravel-go-plugin`:

```
/plugin install laravel-go-plugin@sdlc-marketplace
```

To install standalone (if you want Go skills without a stack provider):

```
/plugin install go-foundation@sdlc-marketplace
```
