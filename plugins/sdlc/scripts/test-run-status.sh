#!/usr/bin/env bash
# Tests for run-status.sh: header, one marker line per phase (aspects expanded), the cost
# line from usage-report.sh, the waiting and stale notes, and the no-run / bad-state cases.
#
# Run: bash plugins/sdlc/scripts/test-run-status.sh
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATUS="${SCRIPT_DIR}/run-status.sh"

command -v jq >/dev/null 2>&1 || { echo "SKIP: jq not available"; exit 0; }

TMP_ROOT=$(mktemp -d "${TMPDIR:-/tmp}/sdlc-run-status-test.XXXXXX")
trap 'rm -rf "$TMP_ROOT"' EXIT

pass_count=0
fail_count=0

assert_contains() {
    local case_name="$1" needle="$2" haystack="$3"
    case "$haystack" in
        *"$needle"*) pass_count=$((pass_count + 1)); printf 'PASS  %-56s contains %q\n' "$case_name" "$needle" ;;
        *) fail_count=$((fail_count + 1)); printf 'FAIL  %-56s missing %q in:\n%s\n' "$case_name" "$needle" "$haystack" ;;
    esac
}
assert_absent() {
    local case_name="$1" needle="$2" haystack="$3"
    case "$haystack" in
        *"$needle"*) fail_count=$((fail_count + 1)); printf 'FAIL  %-56s unexpected %q in:\n%s\n' "$case_name" "$needle" "$haystack" ;;
        *) pass_count=$((pass_count + 1)); printf 'PASS  %-56s absent %q\n' "$case_name" "$needle" ;;
    esac
}
assert_eq() {
    local case_name="$1" expected="$2" actual="$3"
    if [ "$expected" = "$actual" ]; then
        pass_count=$((pass_count + 1)); printf 'PASS  %-56s = %s\n' "$case_name" "$actual"
    else
        fail_count=$((fail_count + 1)); printf 'FAIL  %-56s expected %q, got %q\n' "$case_name" "$expected" "$actual"
    fi
}

iso_ago_hours() {
    date -u -d "$1 hours ago" +"%Y-%m-%dT%H:%M:%S+00:00" 2>/dev/null || date -u -v-"$1"H +"%Y-%m-%dT%H:%M:%S+00:00"
}

# write_run PROJ UPDATED_AT [EXTRA_JSON_OBJECT]
write_run() {
    local now_iso; now_iso=$(iso_ago_hours 1)
    jq -n --arg started "$now_iso" --arg updated "$2" --argjson extra "${3:-{\}}" '
        {schema_version: 2, task_slug: "add-billing", started_at: $started, updated_at: $updated,
         git_flow: {branch_name: "feat/add-billing"},
         resolved_phases: [["business_analysis"], ["development"], ["qa", "security"], ["documentation"]],
         phase_status: {business_analysis: "completed", "development/backend": "planned",
                        "development/frontend": "pending", qa: "failed", security: "skipped", documentation: "pending"},
         max_total_cost_usd: 5} + $extra' > "$1/.claude/.sdlc-run-active.json"
}

write_usage() {
    mkdir -p "$1/docs/plans/add-billing"
    cat > "$1/docs/plans/add-billing/_usage.jsonl" <<'LOG'
{"event":"pending","ts":"2026-01-01T00:00:00Z","agent_type":"business-analyst","description":"Phase 1/4: business_analysis","phase":"business_analysis","aspect":null,"pass":null}
{"event":"start","ts":"2026-01-01T00:00:01Z","agent_id":"a1","agent_type":"business-analyst"}
{"event":"stop","ts":"2026-01-01T00:01:00Z","agent_id":"a1","agent_type":"business-analyst","model":"claude-sonnet-5","input_tokens":1,"output_tokens":1,"cache_creation_input_tokens":0,"cache_read_input_tokens":0,"turns":3,"cost_usd":0.31,"pricing_note":null,"last_message_chars":200,"usage_source":"measured"}
LOG
}

fresh() { PROJ="${TMP_ROOT}/$1"; mkdir -p "$PROJ/.claude"; }

# ── Case 1: active run with usage ──
fresh active
write_run "$PROJ" "$(iso_ago_hours 0)"
write_usage "$PROJ"
OUT=$(bash "$STATUS" --project-root "$PROJ"); rc=$?
assert_eq "case1 exit 0" "0" "$rc"
assert_contains "case1 header" "SDLC · add-billing · feat/add-billing" "$OUT"
assert_contains "case1 completed phase with cost" "✓ BA" "$OUT"
assert_contains "case1 planned aspect is waiting" "⏸ Dev/backend" "$OUT"
assert_contains "case1 pending aspect" "· Dev/frontend" "$OUT"
assert_contains "case1 failed phase" "✗ QA" "$OUT"
assert_contains "case1 skipped phase" "– Sec" "$OUT"
assert_contains "case1 pending docs" "· Docs" "$OUT"
assert_contains "case1 cost line" '$0.31 / $5.00' "$OUT"
assert_contains "case1 plan waiting reason" "plan ready — reply in chat" "$OUT"
assert_absent "case1 not stale" "stale" "$OUT"

# ── Case 2: no cap prints the bare total ──
fresh nocap
write_run "$PROJ" "$(iso_ago_hours 0)" '{"max_total_cost_usd": null}'
write_usage "$PROJ"
OUT=$(bash "$STATUS" --project-root "$PROJ")
assert_contains "case2 bare total" '$0.31' "$OUT"
assert_absent "case2 no cap suffix" " / $" "$OUT"

# ── Case 3: cost cap wait, stale run ──
fresh capwait
write_run "$PROJ" "$(iso_ago_hours 7)" '{"awaiting": "cost_cap", "phase_status": {"qa": "pending"}, "resolved_phases": [["qa"]]}'
write_usage "$PROJ"
OUT=$(bash "$STATUS" --project-root "$PROJ")
assert_contains "case3 cost cap reason" "cost cap reached — reply in chat" "$OUT"
assert_contains "case3 stale note" "stale" "$OUT"

# ── Case 3b: the cost cap wait marks the next phase ⏸, like the band ──
fresh capmarker
write_run "$PROJ" "$(iso_ago_hours 0)" '{"awaiting": "cost_cap", "resolved_phases": [["business_analysis"], ["development"], ["qa"]], "phase_status": {"business_analysis": "completed", "development": "pending", "qa": "pending"}}'
write_usage "$PROJ"
OUT=$(bash "$STATUS" --project-root "$PROJ")
assert_contains "case3b next phase waits on the cap" "⏸ Dev" "$OUT"
assert_contains "case3b later phase stays pending" "· QA" "$OUT"
assert_contains "case3b cost cap reason" "cost cap reached — reply in chat" "$OUT"
assert_absent "case3b not stale" "stale" "$OUT"

# ── Case 3c: the brief interview runs before any phase: every phase pending, the wait named ──
fresh briefwait
write_run "$PROJ" "$(iso_ago_hours 0)" '{"awaiting": "brief", "resolved_phases": [["business_analysis"], ["qa"]], "phase_status": {"business_analysis": "pending", "qa": "pending"}}'
write_usage "$PROJ"
OUT=$(bash "$STATUS" --project-root "$PROJ")
assert_contains "case3c brief reason" "brief interview — reply in chat" "$OUT"
assert_contains "case3c BA still pending" "· BA" "$OUT"

# ── Case 4: no usage log prints $0.00; a failing usage-report prints a lone dash ──
fresh nolog
write_run "$PROJ" "$(iso_ago_hours 0)"
OUT=$(bash "$STATUS" --project-root "$PROJ")
assert_contains "case4 header without usage" "SDLC · add-billing" "$OUT"
assert_contains "case4 phases without usage" "✓ BA" "$OUT"
assert_contains "case4 empty log costs zero" '$0.00' "$OUT"

SHIM_DIR="${TMP_ROOT}/shim"; mkdir -p "$SHIM_DIR"
cp "$STATUS" "$SHIM_DIR/run-status.sh"
printf '#!/usr/bin/env bash\nexit 3\n' > "$SHIM_DIR/usage-report.sh"
OUT=$(bash "$SHIM_DIR/run-status.sh" --project-root "$PROJ")
assert_eq "case4 failing usage-report prints a dash line" "1" "$(printf '%s\n' "$OUT" | grep -cx '—')"
assert_contains "case4 phases survive usage failure" "✓ BA" "$OUT"

# ── Case 4b: a running dispatch over a pending phase shows the running marker ──
fresh running
write_run "$PROJ" "$(iso_ago_hours 0)" '{"phase_status": {"qa": "pending"}, "resolved_phases": [["qa"]]}'
mkdir -p "$PROJ/docs/plans/add-billing"
cat > "$PROJ/docs/plans/add-billing/_usage.jsonl" <<'LOG'
{"event":"pending","ts":"2026-01-01T00:00:00Z","agent_type":"qa-engineer","description":"Phase 3/4: qa","phase":"qa","aspect":null,"pass":null}
{"event":"start","ts":"2026-01-01T00:00:01Z","agent_id":"q1","agent_type":"qa-engineer"}
LOG
assert_contains "case4b running dispatch marker" "▶ QA" "$(bash "$STATUS" --project-root "$PROJ")"


# ── Case 5: no run / unreadable state ──
fresh norun
OUT=$(bash "$STATUS" --project-root "$PROJ"); rc=$?
assert_eq "case5 exit 0" "0" "$rc"
assert_eq "case5 no active run" "SDLC: no active run" "$OUT"
printf '{"schema_version": 2, "task_sl' > "$PROJ/.claude/.sdlc-run-active.json"
assert_eq "case5 truncated JSON" "SDLC: no active run" "$(bash "$STATUS" --project-root "$PROJ")"
printf '{"schema_version": 1, "task_slug": "old"}\n' > "$PROJ/.claude/.sdlc-run-active.json"
assert_eq "case5 pre-2.0 state" "SDLC: no active run" "$(bash "$STATUS" --project-root "$PROJ")"
printf '{"schema_version": 2, "task_slug": "odd", "resolved_phases": [["qa"]], "phase_status": [1]}\n' > "$PROJ/.claude/.sdlc-run-active.json"
OUT=$(bash "$STATUS" --project-root "$PROJ" 2>&1); rc=$?
assert_eq "case5 non-object phase_status exit 0" "0" "$rc"
assert_contains "case5 non-object phase_status still renders" "· QA" "$OUT"

# ── Case 6: a trailing --project-root without a value fails fast instead of looping ──
if command -v timeout >/dev/null 2>&1; then
    timeout 5 bash "$STATUS" --project-root >/dev/null 2>&1; rc=$?
    assert_eq "case6 dangling --project-root exits 2" "2" "$rc"
fi


echo
printf 'passed: %d  failed: %d\n' "$pass_count" "$fail_count"
[ "$fail_count" -eq 0 ]
