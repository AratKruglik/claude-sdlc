#!/usr/bin/env bash
# Contract tests for /sdlc:discover: the guarantees its design depends on, pinned in the
# prompt files themselves. The agent must stay on Opus without Edit or Bash and keep its
# labels, verdict rule and compact return; the command must stay typed-only, pass the
# model explicitly (or enforce-agent-model.sh writes docs/plans/ into the user's project)
# and never touch pipeline paths.
#
# Run: bash plugins/sdlc/scripts/test-discover-contract.sh
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
AGENT="${PLUGIN_ROOT}/agents/product-researcher.md"
COMMAND="${PLUGIN_ROOT}/skills/discover/SKILL.md"

pass_count=0
fail_count=0

assert_contains() {
    local case_name="$1" needle="$2" haystack="$3"
    case "$haystack" in
        *"$needle"*) pass_count=$((pass_count + 1)); printf 'PASS  %-64s contains %q\n' "$case_name" "$needle" ;;
        *) fail_count=$((fail_count + 1)); printf 'FAIL  %-64s missing %q\n' "$case_name" "$needle" ;;
    esac
}
assert_not_contains() {
    local case_name="$1" needle="$2" haystack="$3"
    case "$haystack" in
        *"$needle"*) fail_count=$((fail_count + 1)); printf 'FAIL  %-64s unexpectedly contains %q\n' "$case_name" "$needle" ;;
        *) pass_count=$((pass_count + 1)); printf 'PASS  %-64s free of %q\n' "$case_name" "$needle" ;;
    esac
}
assert_eq() {
    local case_name="$1" expected="$2" actual="$3"
    if [ "$expected" = "$actual" ]; then
        pass_count=$((pass_count + 1)); printf 'PASS  %-64s = %s\n' "$case_name" "$actual"
    else
        fail_count=$((fail_count + 1)); printf 'FAIL  %-64s expected %q, got %q\n' "$case_name" "$expected" "$actual"
    fi
}

frontmatter() {
    awk 'NR == 1 && $0 != "---" { exit } NR == 1 { next } /^---$/ { exit } { print }' "$1" 2>/dev/null
}
body() {
    awk 'c >= 2 { print; next } /^---$/ { c++ }' "$1" 2>/dev/null
}
fm_value() {
    frontmatter "$1" | awk -v k="^${2}:" '$0 ~ k { sub(/^[^:]*:[[:space:]]*/, ""); print; exit }' | tr -d "\"' \r"
}

# ── product-researcher agent ──
fm=$(frontmatter "$AGENT")
text=$(body "$AGENT")
assert_eq "agent model" "opus" "$(fm_value "$AGENT" model)"
assert_eq "agent effort" "high" "$(fm_value "$AGENT" effort)"
assert_eq "agent maxTurns" "60" "$(fm_value "$AGENT" maxTurns)"
assert_eq "agent tools (no Edit, no Bash)" "tools: [Read, Glob, Grep, Write, WebSearch, WebFetch]" \
    "$(printf '%s\n' "$fm" | grep '^tools:')"
assert_not_contains "agent description has no example block" "<example>" "$fm"
assert_contains "agent description names what it is not for" "Do not use" "$fm"
for needle in '[fact]' '[user]' '[inference]' '[hypothesis]' 'validate-first' 'INCOMPLETE' \
              'Desk research only' '## Kill-level hypotheses' 'no link and access date' \
              'VERDICT:' 'SEGMENT:' 'ALTERNATIVES:' 'TOP_HYPOTHESIS:' 'STATUS:'; do
    assert_contains "agent body" "$needle" "$text"
done

# ── /sdlc:discover command ──
fm=$(frontmatter "$COMMAND")
text=$(body "$COMMAND")
assert_eq "command is typed-only" "true" "$(fm_value "$COMMAND" disable-model-invocation)"
assert_contains "command has an argument hint" "argument-hint:" "$fm"
for needle in 'model: "opus"' 'docs/discovery/' '## Intake decisions' '## Test results' \
              'discovery-{YYYYMMDD}.md' 'update' 'overwrite' 'new slug' 'abort' 'skip' \
              'SDLC_NONINTERACTIVE' 'CLAUDE_PLUGIN_OPTION_NONINTERACTIVE' '3b-special' \
              'transliterate' 'discovery-{YYYYMMDD}' 'inside git repository' \
              'does not exist' 'no kill-level hypotheses'; do
    assert_contains "command body" "$needle" "$text"
done

# ── update loop: reproducible slug, no loss on a failed run, researcher sees the old document ──
agent_text=$(body "$AGENT")
for needle in 'sdlc:product-researcher' 'verbatim idea' 'one dash' 'To update later, run exactly:' \
              'no `STATUS:` line' 'discovery-{YYYYMMDD}-2.md' 'Previous document:' \
              'shown again only if' 'abort = stop' 'Headings and labels stay in English'; do
    assert_contains "command update loop" "$needle" "$text"
done
assert_not_contains "command never renames discovery.md away before the run" \
    'rename the previous `discovery.md`' "$text"
for needle in 'fail or are denied' 'as soon as the alternatives table exists' \
              'keep its kill-level hypotheses and their numbers' 'exactly the top 3'; do
    assert_contains "agent update loop" "$needle" "$agent_text"
done

assert_not_contains "command never touches the run state file" ".sdlc-run-active.json" "$text"
assert_not_contains "command never writes pipeline plan paths" "docs/plans/{" "$text"

echo
echo "=== ${pass_count} passed, ${fail_count} failed ==="
[ "$fail_count" -eq 0 ]
