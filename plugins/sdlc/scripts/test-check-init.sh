#!/usr/bin/env bash
# Tests for check-init.sh: the generated .claude/sdlc-check.sh runs the active stacks' checks,
# honours the sdlc.local.yaml override, reports failures with exit 1, regenerates a managed file,
# leaves a hand-written one alone, and --dry-run writes nothing.
#
# Run: bash plugins/sdlc/scripts/test-check-init.sh
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INIT="${SCRIPT_DIR}/check-init.sh"
REAL_PLUGINS_ROOT="$(cd "${SCRIPT_DIR}/../../.." && pwd)/plugins"

command -v jq >/dev/null 2>&1 || { echo "SKIP: jq not available"; exit 0; }

TMP_ROOT=$(mktemp -d "${TMPDIR:-/tmp}/sdlc-checkinit-test.XXXXXX")
trap 'rm -rf "$TMP_ROOT"' EXIT

pass_count=0
fail_count=0
assert_eq() {
    if [ "$2" = "$3" ]; then pass_count=$((pass_count + 1)); printf 'PASS  %-56s = %s\n' "$1" "$3"
    else fail_count=$((fail_count + 1)); printf 'FAIL  %-56s expected %q, got %q\n' "$1" "$2" "$3"; fi
}
assert_contains() {
    case "$3" in
        *"$2"*) pass_count=$((pass_count + 1)); printf 'PASS  %-56s contains %q\n' "$1" "$2" ;;
        *) fail_count=$((fail_count + 1)); printf 'FAIL  %-56s missing %q\n' "$1" "$2" ;;
    esac
}
run_init() { bash "$INIT" --repo "$1" --plugins-root "$REAL_PLUGINS_ROOT" "${@:2}"; }
CHECK=".claude/sdlc-check.sh"

REPO="$TMP_ROOT/laravel"; mkdir -p "$REPO"
printf '{"require":{"laravel/framework":"^11"}}\n' > "$REPO/composer.json"
OUT=$(run_init "$REPO" --dry-run)
assert_contains "dry-run shows the script" "check php\\ artisan\\ test" "$OUT"
assert_eq "dry-run writes nothing" "no" "$([ -e "$REPO/$CHECK" ] && echo yes || echo no)"

OUT=$(run_init "$REPO")
assert_contains "laravel checks listed" "php artisan test" "$OUT"
assert_eq "script is executable" "yes" "$([ -x "$REPO/$CHECK" ] && echo yes || echo no)"
assert_eq "script parses" "0" "$(bash -n "$REPO/$CHECK"; echo $?)"

mkdir -p "$REPO/.claude"
printf 'post_pipeline_checks:\n  - "echo first"\n  - "exit 3"\n  - echo "last  check"\n' > "$REPO/.claude/sdlc.local.yaml"
run_init "$REPO" >/dev/null
OUT=$(bash "$REPO/$CHECK" 2>&1); code=$?
assert_eq "a failing check exits 1" "1" "$code"
assert_contains "later checks still run, quoting kept" "last  check" "$OUT"
assert_contains "failure is listed" "1 of 3 checks failed" "$OUT"
assert_eq "override replaces stack checks" "0" "$(grep -c 'artisan' "$REPO/$CHECK")"

printf 'post_pipeline_checks:\n  - "true"\n' > "$REPO/.claude/sdlc.local.yaml"
run_init "$REPO" >/dev/null
OUT=$(bash "$REPO/$CHECK" 2>&1); code=$?
assert_eq "all passing exits 0" "0" "$code"
assert_contains "pass summary" "all 1 checks passed" "$OUT"

printf '#!/bin/sh\necho mine\n' > "$REPO/$CHECK"
OUT=$(run_init "$REPO")
assert_contains "hand-written file warned" "without the sdlc-marketplace marker" "$OUT"
assert_eq "hand-written file untouched" "echo mine" "$(tail -1 "$REPO/$CHECK")"

REPO="$TMP_ROOT/vanilla"; mkdir -p "$REPO"
OUT=$(run_init "$REPO")
assert_contains "vanilla has nothing to write" "Nothing written" "$OUT"
assert_eq "vanilla writes no file" "no" "$([ -e "$REPO/$CHECK" ] && echo yes || echo no)"

echo
echo "=== ${pass_count} passed, ${fail_count} failed ==="
[ "$fail_count" -eq 0 ]
