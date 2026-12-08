---
name: go-conventions
description: |
  Go language conventions for any Go codebase: errors as values (wrapping with %w, errors.Is / errors.As, sentinel and typed errors, no panic for expected failures), context.Context propagation and cancellation, small interfaces declared by the consumer, struct design and useful zero values, goroutines, channels and sync without leaks or races, generics where they remove duplication, package layout and naming (Effective Go, Go Code Review Comments). Stack-agnostic — referenced by laravel-go-plugin.

  Use this skill to:
  - Write Go that passes gofmt, go vet and the project's linters.
  - Handle errors and cancellation the idiomatic way.
  - Choose where an interface goes and how a package is named.

  Do NOT use this skill for:
  - go.mod, formatting and linting setup — see go-foundation:go-tooling.
  - Tests — see go-foundation:go-testing.
  - Framework APIs (routing, models, queues) — see the stack plugin's skills.
user-invocable: false
paths: ["**/*.go"]
---

# Go Conventions

## Know the Go version first

The `go` directive (and `toolchain`, if any) in `go.mod` decides which language features and standard library APIs exist. Never raise it to make your code compile, and never use an API newer than it.

## Errors

- Errors are values: return `error` as the last result and check it right away. `if err != nil { return ..., fmt.Errorf("load user %d: %w", id, err) }` — wrap with `%w` and context (lowercase, no trailing punctuation, no "failed to").
- Sentinel errors (`var ErrNotFound = errors.New("not found")`) or typed errors (`type ValidationError struct{...}`) for conditions callers branch on; callers use `errors.Is` / `errors.As`, never string comparison.
- Handle an error once: either return it or log it, not both.
- `panic` only for programmer errors that cannot happen (impossible switch case, failed `regexp.MustCompile` on a literal). Never for input, I/O or database failures.
- Never discard an error with `_` unless the call cannot fail in a way that matters, and say so in a comment.

## Context

- `ctx context.Context` is the first parameter of every function that does I/O, blocks, or calls something that does. Pass the request's context through; do not store it in a struct.
- `context.Background()` only in `main`, tests and top-level jobs; `context.TODO()` never in finished code.
- Respect cancellation in loops and long work: check `ctx.Err()` or `select` on `ctx.Done()`.
- `context.WithValue` only for request-scoped data that crosses API boundaries (request IDs, the authenticated user) — with an unexported key type. Never for optional parameters.

## Types and interfaces

- Make the zero value useful (`var buf bytes.Buffer`, a `sync.Mutex` field). Constructors (`NewThing(...)`) when a type needs setup or validation.
- Accept interfaces, return concrete types. Declare an interface in the package that uses it, with only the methods it calls (`type userStore interface { FindUser(ctx context.Context, id int64) (User, error) }`). Do not add an interface with one implementation and no test double.
- Pointer receivers when the method mutates or the struct is large; be consistent across a type's methods.
- Generics for container-like or algorithmic code that would otherwise be duplicated per type; not for business logic that has one type.

## Concurrency

- Do not start a goroutine without knowing how it ends. Tie its lifetime to a `context` and wait for it (`sync.WaitGroup`, `errgroup.Group`).
- `errgroup.WithContext` for a group of concurrent calls that should fail together.
- The goroutine that writes to a channel closes it; never close a channel from the receiving side. Unbuffered channels unless a buffer size has a reason.
- Shared mutable state: guard it with a `sync.Mutex` next to the fields it protects, or hand it off through a channel. Copying a struct that contains a mutex is a bug (`go vet` catches it).
- Run tests with `-race` when touching concurrent code.

## Package layout and naming

- Package names are short, lowercase, single words, no underscores, no `util` / `common` / `helpers` / `base`. Name things so the call site reads well: `user.Store`, not `user.UserStore`.
- `internal/` for code other modules must not import. Follow the project's existing directory layout before inventing one.
- `MixedCaps`, never underscores. Initialisms keep one case: `userID`, `HTTPClient`, `parseURL`.
- Exported identifiers get a doc comment starting with the identifier's name.
- Getters have no `Get` prefix (`u.Name()`); one-method interfaces end in `-er` (`Reader`, `Notifier`).

## Style details

- Early returns over `else` after a `return`; keep the happy path at the left margin.
- `defer` cleanup right after acquiring the resource (`defer rows.Close()`), and check `rows.Err()` after the loop.
- No naked returns in functions longer than a few lines.
- Logging through `log/slog` or the logger the project wires, with key-value attributes. No `fmt.Println` in production paths. Never log tokens, passwords or personal data.
