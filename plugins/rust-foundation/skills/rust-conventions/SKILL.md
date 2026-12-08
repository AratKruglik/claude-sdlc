---
name: rust-conventions
description: |
  Rust language conventions for any Rust codebase: ownership and borrowing, value types and enums for state, error handling (Result, ?, thiserror for libraries, no unwrap/expect on input), Option without panics, traits and generics (impl Trait vs dyn Trait), async/await on tokio (no blocking on the runtime, Send futures, cancellation), shared state (Arc, Mutex, channels), unsafe discipline, visibility and module layout, and Rust API naming. Stack-agnostic — referenced by laravel-rust-plugin.

  Use this skill to:
  - Write Rust that compiles cleanly under the project's edition and lints.
  - Choose between owned and borrowed data, struct and enum, generics and trait objects.
  - Model failures and absence without panics.
  - Name and lay out modules the way the rest of the Rust ecosystem does.

  Do NOT use this skill for:
  - Cargo.toml, features, formatting and clippy setup — see rust-foundation:cargo-tooling.
  - Tests — see rust-foundation:rust-testing.
  - Framework APIs (routing, models, queues) — see the stack plugin's skills.
user-invocable: false
paths: ["**/*.rs"]
---

# Rust Conventions

## Know the edition and toolchain first

Read them before writing a line — they decide what compiles:

- `edition` and `rust-version` in `Cargo.toml` (or `[workspace.package]`); `rust-toolchain.toml` pins the toolchain when present.
- `[lints]` / `[workspace.lints]` tables and crate-level `#![deny(...)]` / `#![warn(...)]` attributes.

Never change the edition, `rust-version`, the toolchain pin or lint levels to make your code compile. Fix the code. Never use a language or std feature newer than the pinned `rust-version`.

## Ownership and borrowing

- Take `&str` / `&[T]` / `&T` in parameters when the function only reads; take `String` / `Vec<T>` / `T` when it stores the value. Return owned values from constructors and builders.
- Do not `.clone()` to quiet the borrow checker. Restructure: shorten a borrow, split a struct, or pass ownership. A clone is fine when the copy is the intent (cheap `Arc` clones, small `Copy`-like data).
- Prefer iterators (`iter().map().filter().collect()`) over index loops; never `collect()` just to iterate again.
- `Cow<'_, str>` only where a function sometimes allocates and sometimes does not and the difference matters.

## Types

- `struct` for data, `enum` for closed sets of states with data in the variants — instead of a cluster of `Option`s and `bool`s.
- Newtypes for identifiers and validated values (`struct UserId(i64)`, `struct Email(String)` with a fallible constructor) so the type system carries the invariant.
- `match` exhaustively over your own enums — no `_ =>` arm that would silently swallow a new variant. Mark public enums that will grow `#[non_exhaustive]`.
- Derive what the type honestly supports (`Debug`, `Clone`, `PartialEq`, `serde::{Serialize, Deserialize}`); do not derive `Debug` on types holding secrets — implement it to redact.

## Errors and absence

- `Result<T, E>` for recoverable failures, propagated with `?`. Panics (`unwrap`, `expect`, indexing out of bounds, `panic!`) are for broken invariants only — never for input, network, disk or database results.
- `expect("why this cannot fail")` is acceptable on a compile-time-known value (a literal regex, a constant parse); `unwrap()` in production code needs the same justification and should rarely appear.
- Libraries and domain modules define error enums with `thiserror` (`#[derive(Debug, thiserror::Error)]`), with `#[from]` for wrapped sources. Application glue may use the framework's error type or `anyhow` — follow what the project already uses.
- Add context when propagating (`.map_err(|e| MyError::Load { path, source: e })`), do not discard the source.
- `Option` with `?`, `ok_or` / `ok_or_else`, `let Some(x) = ... else { return ... };` — not `if x.is_none() { ... } x.unwrap()`.

## Traits and generics

- `impl Trait` in argument position for one concrete type flowing through; generics with bounds when the caller picks the type; `Box<dyn Trait>` / `Arc<dyn Trait>` only for heterogeneous collections or runtime selection.
- Small traits describing a capability (`trait Mailer { async fn send(&self, message: Message) -> Result<(), MailError>; }`) are the seam for test doubles and swappable implementations. Do not add a trait with one implementation and no test double.
- Implement standard traits (`From`, `TryFrom`, `Display`, `FromStr`, `Default`) instead of ad-hoc conversion functions.

## Async

- Use the runtime the project uses (tokio in nearly every server stack). Never block a runtime thread: no `std::thread::sleep`, blocking file or network I/O, or CPU-heavy loops inside `async fn` — use the async API, or `tokio::task::spawn_blocking` for unavoidable blocking work.
- Futures sent to a multi-threaded runtime must be `Send`: do not hold a `std::sync::MutexGuard`, `Rc` or `RefCell` borrow across an `.await`.
- `tokio::join!` / `try_join!` for a fixed number of concurrent calls, `JoinSet` for a dynamic number. A bare `tokio::spawn` is fire-and-forget — keep the `JoinHandle` when the result or failure matters.
- Shared state: `Arc<T>` for shared ownership, `tokio::sync::Mutex` only when the lock is held across `.await` (otherwise `std::sync::Mutex` is faster), channels (`mpsc`, `broadcast`) for handing work between tasks.

## unsafe

- No new `unsafe` unless there is no safe alternative. Every `unsafe` block gets a `// SAFETY:` comment stating the invariant that makes it sound.
- Never use `unsafe` (`transmute`, `get_unchecked`, `from_utf8_unchecked`) to silence a compile error or win a micro-benchmark.

## Visibility and layout

- Private by default; `pub(crate)` for crate-internal API; `pub` only for what another crate or module boundary consumes. Re-export a module's public surface from its `mod.rs` / `lib.rs`.
- Keep code in the module that owns the concept; no catch-all `utils` / `helpers` / `common` modules.
- Mirror the project's module style (`mod.rs` vs `foo.rs` + `foo/`).

## Naming (Rust API Guidelines)

- Types and traits `UpperCamelCase`; functions, methods, modules and variables `snake_case`; constants and statics `SCREAMING_SNAKE_CASE`.
- Conversions: `as_` (cheap borrow), `to_` (expensive or owned), `into_` (consumes self). Getters have no `get_` prefix (`fn name(&self)`).
- Predicates read as assertions: `is_empty`, `has_children`, `can_retry`.
- Document public items with `///` (summary line, `# Errors` / `# Panics` sections where they apply).

## Logging

- `tracing` (`tracing::info!`, spans with `#[tracing::instrument]`) or whatever logger the project wires. No `println!` / `dbg!` in production paths.
- Never log tokens, passwords or personal data; use `skip(...)` on `#[instrument]` for sensitive arguments.
