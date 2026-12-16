#!/usr/bin/env bash
# Contract tests for /sdlc:plan and /sdlc:audit: both stay typed-only, pass the model on every
# dispatch (or enforce-agent-model.sh rewrites it), keep the [pass:plan] marker that holds the
# architect on its model_plan: tier, reuse the orchestrator's base prompts instead of copies,
# and never branch, open a PR or edit code.
#
# Run: bash plugins/sdlc/scripts/test-plan-audit-contract.sh
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
PLAN="${PLUGIN_ROOT}/skills/plan/SKILL.md"
AUDIT="${PLUGIN_ROOT}/skills/audit/SKILL.md"
SKILL="${PLUGIN_ROOT}/skills/pipeline-orchestrator/SKILL.md"

pass_count=0
fail_count=0

assert_contains() {
    case "$3" in
        *"$2"*) pass_count=$((pass_count + 1)); printf 'PASS  %-48s contains %q\n' "$1" "$2" ;;
        *) fail_count=$((fail_count + 1)); printf 'FAIL  %-48s missing %q\n' "$1" "$2" ;;
    esac
}
assert_not_contains() {
    case "$3" in
        *"$2"*) fail_count=$((fail_count + 1)); printf 'FAIL  %-48s unexpectedly contains %q\n' "$1" "$2" ;;
        *) pass_count=$((pass_count + 1)); printf 'PASS  %-48s free of %q\n' "$1" "$2" ;;
    esac
}

frontmatter() { awk 'NR == 1 { next } /^---$/ { exit } { print }' "$1" 2>/dev/null; }
body() { awk 'c >= 2 { print; next } /^---$/ { c++ }' "$1" 2>/dev/null; }

for cmd in "$PLAN" "$AUDIT"; do
    name="$(basename "$(dirname "$cmd")")"
    fm=$(frontmatter "$cmd")
    text=$(body "$cmd")
    assert_contains "$name is typed-only" "disable-model-invocation: true" "$fm"
    assert_contains "$name has an argument hint" "argument-hint:" "$fm"
    assert_contains "$name reuses the orchestrator prompts" "pipeline-orchestrator/SKILL.md" "$text"
    assert_contains "$name passes the model explicitly" "Always pass it" "$text"
    assert_contains "$name writes under docs/plans" "docs/plans/{task_slug}/" "$text"
    assert_contains "$name says it writes no run state" "writes no pipeline state" "$text"
    for forbidden in "gh pr create" "checkout -b" "git switch" "git commit" "development_implement"; do
        assert_not_contains "$name never mutates the repo" "$forbidden" "$text"
    done
done

plan_text=$(body "$PLAN")
for needle in "[pass:plan]" "model_plan:" "business_analysis" "development_plan" \
              "database → backend → frontend → testing" "Contract for frontend" \
              "02-development-plan{-aspect}.md" "run-plan.sh" "No source file is changed"; do
    assert_contains "plan body" "$needle" "$plan_text"
done

audit_text=$(body "$AUDIT")
for needle in 'subagent_type: "sdlc:security-analyst"' 'model: "opus"' "merge-base" \
              "--exclude-standard" "04-security.md" "no implementation report" "Report-only"; do
    assert_contains "audit body" "$needle" "$audit_text$(frontmatter "$AUDIT")"
done

# Slash commands are skills (skills/<name>/SKILL.md); a commands/ directory must not come back.
stray=$(find "${PLUGIN_ROOT}/.." -mindepth 2 -maxdepth 2 -type d -name commands)
assert_not_contains "no plugin has a commands/ directory" "commands" "$stray"

# The base prompts the commands point at must still exist under these headings.
skill_text=$(cat "$SKILL")
for heading in "### business_analysis" "### development_plan" "### security" "=== PER-CALL CONTEXT ==="; do
    assert_contains "orchestrator still defines" "$heading" "$skill_text"
done

echo
echo "=== ${pass_count} passed, ${fail_count} failed ==="
[ "$fail_count" -eq 0 ]
