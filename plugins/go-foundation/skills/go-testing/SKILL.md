---
name: go-testing
description: |
  Testing Go code with the standard testing package: table-driven tests with t.Run subtests, t.Helper, t.Cleanup and t.TempDir, error-path assertions with errors.Is / errors.As, net/http/httptest for handlers and clients, fakes behind consumer-defined interfaces, deterministic time, the race detector, go test filtering, testdata fixtures, and coverage. Stack-agnostic — referenced by laravel-go-plugin.

  Use this skill to:
  - Decide where a test goes and what it should exercise.
  - Write table-driven tests that read well and fail clearly.
  - Replace external systems with test doubles at the right seam.

  Do NOT use this skill for:
  - Framework HTTP / database test helpers — see the stack plugin's testing skill, which takes precedence.
  - Language idioms — see go-foundation:go-conventions.
user-invocable: false
paths: ["**/*_test.go", "**/testdata/**"]
---

# Go Testing

## Where tests live

- `foo_test.go` next to `foo.go`. Same package (`package foo`) to test internals; external package (`package foo_test`) to test only the public API. Follow what the package already does.
- Fixtures in a `testdata/` directory (ignored by the go tool).
- Feature tests that boot the whole application live where the project keeps them (often `tests/`); follow the framework's conventions.

## Writing tests

- Name tests after behaviour: `TestCreatePost_RejectsEmptyTitle`.
- **Table-driven** when the same logic runs over several inputs:

```go
tests := []struct {
	name    string
	input   string
	want    int
	wantErr error
}{
	{name: "valid", input: "42", want: 42},
	{name: "not a number", input: "x", wantErr: ErrInvalid},
}
for _, tt := range tests {
	t.Run(tt.name, func(t *testing.T) {
		got, err := Parse(tt.input)
		if !errors.Is(err, tt.wantErr) {
			t.Fatalf("Parse(%q) error = %v, want %v", tt.input, err, tt.wantErr)
		}
		if got != tt.want {
			t.Errorf("Parse(%q) = %d, want %d", tt.input, got, tt.want)
		}
	})
}
```

- Failure messages say what was called, what came back and what was expected: `got X, want Y`.
- `t.Fatalf` when the test cannot continue, `t.Errorf` to report and keep checking.
- Helpers call `t.Helper()` first; cleanup with `t.Cleanup`, temp files with `t.TempDir()`, env vars with `t.Setenv`.
- Assertion libraries (`testify`) only if the project already uses them.
- No `time.Sleep` to wait for something — use channels, a polling helper with a deadline, or an injected clock.

## Test doubles

- Code under test depends on a small interface declared where it is used; the test passes a hand-written fake that records calls or returns canned results.
- `httptest.NewServer` to fake an external HTTP API; `httptest.NewRecorder` + `handler.ServeHTTP` to test a handler directly.
- No real network in unit tests. Database tests use the project's test database setup — never a shared or production database.

## Running

- `go test ./...`; filter with `-run 'TestName/subtest'`; one package with `go test ./path/to/pkg`.
- `-race` when the change touches goroutines, channels or shared state.
- `-count=1` to bypass the test cache when a test depends on something outside the package.
- Coverage: `go test -cover ./...` or `-coverprofile=cover.out` when CI collects it.
