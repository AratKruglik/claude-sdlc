---
name: cargo-tooling
description: |
  Rust project tooling with Cargo: Cargo.toml (package metadata, edition, rust-version, dependencies and version requirements, features, dev-dependencies, build scripts, profiles, lints), workspaces and workspace inheritance, the Cargo.lock policy, cargo build / check / test / run / update, rustfmt and rustfmt.toml, clippy and clippy.toml. Stack-agnostic — referenced by laravel-rust-plugin.

  Use this skill to:
  - Add a dependency or a feature the way the project already manages them.
  - Run the project's formatter, linter, build and tests the way CI does.
  - Keep a workspace consistent.

  Do NOT use this skill for:
  - Language idioms — see rust-foundation:rust-conventions.
  - Testing patterns — see rust-foundation:rust-testing.
user-invocable: false
paths: ["**/Cargo.toml", "**/Cargo.lock", "**/rustfmt.toml", "**/.rustfmt.toml", "**/clippy.toml", "**/rust-toolchain.toml", "**/build.rs"]
---

# Cargo Tooling

## Read the manifest first

- `[package]`: `edition`, `rust-version`, `publish`, `[lib] name` (the crate name your code imports may differ from the package name).
- `[dependencies]` with their `features`; `[dev-dependencies]`; `[build-dependencies]` and `build.rs` (what it watches and generates).
- `[workspace]` with `members` and `[workspace.dependencies]` / `[workspace.package]` / `[workspace.lints]` — members inherit with `dep.workspace = true` / `edition.workspace = true`.
- `[profile.*]` overrides and `.cargo/config.toml` (target dir, aliases, rustflags).

## Dependencies

- Add with `cargo add <crate>` (`--dev`, `--features a,b`, `-p <member>` in a workspace) or edit `Cargo.toml` by hand in the project's existing style. In a workspace that uses `[workspace.dependencies]`, add the version there and `crate.workspace = true` in the member.
- Caret requirements (`"1.4"`) as the ecosystem default; pin exactly (`"=1.4.2"`) only with a reason in a comment.
- Enable only the features you use; check whether a feature already pulls in what you need before adding a crate.
- Never add a dependency for a few lines of code the standard library or an existing dependency already covers.
- `Cargo.lock` is committed for binaries and applications. Update deliberately: `cargo update -p <crate>` for one crate, never a blanket `cargo update` inside a feature change.

## Commands

| Task | Command |
|---|---|
| Fast type check | `cargo check --all-targets` |
| Build | `cargo build` (`--release` only when asked) |
| Tests | `cargo test` (`cargo test <name>` to filter, `-p <member>` in a workspace) |
| Run the binary / a CLI command | `cargo run -- <args>` |
| Format | `cargo fmt` (`cargo fmt --check` in CI) |
| Lint | `cargo clippy --all-targets` (add `-- -D warnings` when CI does) |
| Dependency tree | `cargo tree -i <crate>` (why is this crate here) |

In a workspace, run commands from the root; add `--workspace` when CI does.

## Formatting

- `rustfmt.toml` / `.rustfmt.toml` holds the project's style (edition, `max_width`, import grouping). Follow it; never edit it to make a diff smaller.
- Standalone `rustfmt <file>` does not read the edition from `Cargo.toml`; pass `--edition <edition>` or use `cargo fmt`.

## Clippy

- Fix clippy findings in code you touch. `#[allow(clippy::lint_name)]` only on the narrowest item, with a comment saying why — never crate-wide, never to pass CI.
- Never edit `clippy.toml`, `[lints]` tables or `rustfmt.toml` to silence a finding.

## Build scripts

- `build.rs` runs on every build where its `rerun-if-changed` inputs changed. Keep it fast and deterministic; no network access.
- Generated code goes to `OUT_DIR`, never into `src/`.
