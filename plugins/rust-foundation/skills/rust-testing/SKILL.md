---
name: rust-testing
description: |
  Testing Rust code: unit tests in #[cfg(test)] modules, integration tests in tests/, async tests with #[tokio::test], assertions and error-path tests, trait-based test doubles, fixtures and builders, deterministic time and randomness, cargo test filtering, doc tests, and coverage with cargo-llvm-cov. Stack-agnostic — referenced by laravel-rust-plugin.

  Use this skill to:
  - Decide where a test goes and what it should exercise.
  - Test async code and failure paths without flakiness.
  - Replace external systems with test doubles at the right seam.

  Do NOT use this skill for:
  - Framework HTTP / database test helpers — see the stack plugin's testing skill, which takes precedence.
  - Language idioms — see rust-foundation:rust-conventions.
user-invocable: false
paths: ["**/tests/**/*.rs", "**/*_test.rs", "**/*_tests.rs"]
---

# Rust Testing

## Where tests live

- **Unit tests** sit next to the code in a `#[cfg(test)] mod tests { use super::*; ... }` block at the bottom of the file. They may test private functions.
- **Integration tests** live in `tests/*.rs` (each file is its own crate) and use only the public API. Shared helpers go in `tests/common/mod.rs` (or the module layout the project already uses), not in a `tests/common.rs` that would be compiled as a test crate.
- **Doc tests** in `///` examples on public API run with `cargo test`; keep them compiling.

Follow the project's existing split before adding a new style.

## Writing tests

- One behaviour per test, named after it: `rejects_expired_tokens`, `creates_post_for_authenticated_user`.
- Arrange / act / assert, in that order. `assert_eq!(actual, expected)` and `assert!(matches!(value, Pattern { .. }))` with a message when the failure would otherwise be cryptic.
- Test the failure paths: return `Result<(), Box<dyn std::error::Error>>` from a test to use `?`, and assert errors with `matches!(err, MyError::NotFound { .. })` rather than comparing strings.
- `#[should_panic(expected = "...")]` only for code whose contract is to panic.
- No `sleep` to wait for something — await it, poll with a timeout, or inject a clock.

## Async tests

- `#[tokio::test]` for async tests (`#[tokio::test(flavor = "multi_thread")]` only when the code under test needs it).
- Control time with `tokio::time::pause()` / `advance()` (tokio's `test-util` feature) instead of real delays.

## Test doubles

- Put external systems (HTTP APIs, mailers, payment providers, clocks, random sources) behind a small trait and hand the code under test a fake that records calls or returns canned results.
- Prefer hand-written fakes; use `mockall` only if the project already depends on it.
- No real network in unit tests. Database tests use the project's test database setup (transactions rolled back, an in-memory SQLite or a disposable database) — never a shared or production database.

## Fixtures

- Builder functions or `Default` + struct update syntax (`User { email: "a@b.c".into(), ..User::fake() }`) keep tests short and explicit about the field that matters.
- Use the framework's factories when they exist.

## Running

- `cargo test` runs unit, integration and doc tests. Filter with `cargo test <substring>`, one integration file with `cargo test --test <file_stem>`, a workspace member with `-p <member>`.
- `cargo test -- --nocapture` to see output of a passing test while debugging; do not leave debug prints in.
- Coverage when CI collects it: `cargo llvm-cov` (install `cargo-llvm-cov` first) — do not add it to a project that does not use it.
