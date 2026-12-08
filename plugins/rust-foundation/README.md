# rust-foundation

Shared Rust foundation skills for the [SDLC Marketplace](../../README.md).

This is a **pure skill library** — no agent, no stack profile. It ships stack-agnostic Rust conventions referenced by every Rust plugin in the marketplace (today: `laravel-rust-plugin`).

## Skills

| Skill | Description |
|---|---|
| `rust-foundation:rust-conventions` | Ownership and borrowing, `Result` errors with `thiserror` / `?`, no `unwrap` / `expect` on input, enums for state, traits and generics (`impl Trait` / `dyn Trait`), async with tokio (no blocking on the runtime, `Send` futures), `unsafe` discipline, naming and module layout |
| `rust-foundation:cargo-tooling` | `Cargo.toml` (edition, `rust-version`, dependencies, features, profiles), workspaces, `Cargo.lock` policy, `cargo build` / `check` / `test` / `run`, `rustfmt`, `clippy` |
| `rust-foundation:rust-testing` | Unit tests in `#[cfg(test)]` modules, integration tests in `tests/`, `#[tokio::test]`, trait-based test doubles, fixtures, `cargo test` filtering, coverage |

## Dependencies

- [`sdlc`](../sdlc) — core pipeline (auto-pulled on install)

## Installation

This plugin is pulled automatically as a dependency of `laravel-rust-plugin`:

```
/plugin install laravel-rust-plugin@sdlc-marketplace
```

To install standalone (if you want Rust skills without a stack provider):

```
/plugin install rust-foundation@sdlc-marketplace
```
