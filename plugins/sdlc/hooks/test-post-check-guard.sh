#!/usr/bin/env bash
# Tests for post-check-guard.sh (Stop) and the sdlc core config-protection entry in hooks.json.
#
# Run: bash plugins/sdlc/hooks/test-post-check-guard.sh
set -uo pipefail

HOOKS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GUARD="${HOOKS_DIR}/post-check-guard.sh"

command -v jq >/dev/null 2>&1 || { echo "SKIP: jq not available"; exit 0; }

TMP_ROOT=$(mktemp -d "${TMPDIR:-/tmp}/sdlc-postguard-test.XXXXXX")
trap 'rm -rf "$TMP_ROOT"' EXIT

pass_count=0
fail_count=0
assert_eq() {
    if [ "$2" = "$3" ]; then pass_count=$((pass_count + 1)); printf 'PASS  %-58s = %s\n' "$1" "$3"
    else fail_count=$((fail_count + 1)); printf 'FAIL  %-58s expected %q, got %q\n' "$1" "$2" "$3"; fi
}

now=$(date -u +%Y-%m-%dT%H:%M:%SZ)
write_state() {
    mkdir -p "$1/.claude"
    jq -n --arg now "$now" --argjson s "$2" '{schema_version: 2, task_slug: "feat-x", started_at: $now, updated_at: $now, git_flow: {task_type: "feature"}, phase_status: $s}' > "$1/.claude/.sdlc-run-active.json"
}
stop() { printf '{"hook_event_name":"Stop","cwd":"%s","stop_hook_active":%s}' "$1" "${2:-false}" | bash "$GUARD" 2>/dev/null; echo $?; }

P="$TMP_ROOT/p"; mkdir -p "$P"
assert_eq "no run state: allow" "0" "$(stop "$P")"

write_state "$P" '{"business_analysis":"completed","development":"pending","qa":"pending"}'
assert_eq "a pending phase (gate waits): allow" "0" "$(stop "$P")"

write_state "$P" '{"business_analysis":"completed","development/backend":"planned"}'
assert_eq "plan gate, nothing pending (planned): allow" "0" "$(stop "$P")"

write_state "$P" '{"business_analysis":"completed","development/backend":"approved"}'
assert_eq "approved, implement not done: allow" "0" "$(stop "$P")"

write_state "$P" '{"business_analysis":"completed","development":"completed","documentation":"completed"}'
jq '.awaiting = "cost_cap"' "$P/.claude/.sdlc-run-active.json" > "$P/s.json" && mv "$P/s.json" "$P/.claude/.sdlc-run-active.json"
assert_eq "question open (awaiting): allow" "0" "$(stop "$P")"

write_state "$P" '{"business_analysis":"completed","development":"completed","qa":"skipped-cost-cap","security":"failed","documentation":"completed"}'
assert_eq "terminal statuses only (skipped-*, failed): block" "2" "$(stop "$P")"

write_state "$P" '{"business_analysis":"completed","development":"completed","qa":"skipped","documentation":"completed"}'
assert_eq "all done, no 05-post-checks.md: block" "2" "$(stop "$P")"
assert_eq "block names the missing step" "1" "$(printf '{"hook_event_name":"Stop","cwd":"%s"}' "$P" | bash "$GUARD" 2>&1 >/dev/null | grep -c 'Step 4')"
assert_eq "already continued once: allow" "0" "$(stop "$P" true)"

mkdir -p "$P/docs/plans/feat-x" && echo ok > "$P/docs/plans/feat-x/05-post-checks.md"
assert_eq "05-post-checks.md written: allow" "0" "$(stop "$P")"

printf '{"hook_event_name":"SubagentStop","cwd":"%s"}' "$P" | bash "$GUARD" >/dev/null 2>&1
assert_eq "other events: allow" "0" "$?"

# The settings / check-script protection entry, run exactly as hooks.json spells it.
cmd=$(jq -r '.hooks.PreToolUse[] | select(.matcher == "Edit|Write") | .hooks[0].command' "${HOOKS_DIR}/hooks.json")
edit() { printf '{"hook_event_name":"PreToolUse","tool_name":"Edit","cwd":"%s","tool_input":{"file_path":"%s/%s"}}' "$1" "$1" "$2" | (cd "$(dirname "$(dirname "$(dirname "$HOOKS_DIR")")")" && CLAUDE_PLUGIN_ROOT="$(dirname "$HOOKS_DIR")" sh -c "$cmd") | jq -rs '.[0].hookSpecificOutput.permissionDecision // "allow"' 2>/dev/null; }
assert_eq "run: settings.json edit denied" "deny" "$(edit "$P" .claude/settings.json)"
assert_eq "run: sdlc-check.sh edit denied" "deny" "$(edit "$P" .claude/sdlc-check.sh)"
assert_eq "run: project hook edit denied" "deny" "$(edit "$P" .claude/hooks/on-stop.sh)"
assert_eq "run: sdlc.local.yaml edit denied" "deny" "$(edit "$P" .claude/sdlc.local.yaml)"
assert_eq "run: source edit allowed" "allow" "$(edit "$P" src/app.ts)"
assert_eq "run: state file edit allowed" "allow" "$(edit "$P" .claude/.sdlc-run-active.json)"
rm "$P/.claude/.sdlc-run-active.json"
assert_eq "no run: settings.json edit allowed" "allow" "$(edit "$P" .claude/settings.json)"

echo
echo "=== ${pass_count} passed, ${fail_count} failed ==="
[ "$fail_count" -eq 0 ]
