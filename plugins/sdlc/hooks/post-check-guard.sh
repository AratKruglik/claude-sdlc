#!/usr/bin/env bash
# Stop hook: a pipeline run cannot end before its post-pipeline checks have run.
#
# Fires on every turn end, so it is a no-op unless a fresh .claude/.sdlc-run-active.json exists,
# every phase step is past "pending" (so the branch and plan-approval gates, where the
# orchestrator ends its turn to wait for the user, are never touched), and
# docs/plans/{task_slug}/05-post-checks.md, the Step 4 output, is still missing. Then it exits
# 2 with the reason on stderr, which keeps Claude working on Step 4.
#
# It blocks once per stop: with stop_hook_active it lets the turn end, so a model that cannot
# run the checks is reported, not looped. Whether a failing check gets a fix pass stays with
# post_check_fix_attempts in Step 4; this hook only makes skipping Step 4 impossible.
# Fails open on every error.
set -uo pipefail

# shellcheck source=_telemetry-lib.sh
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_telemetry-lib.sh"

payload=$(cat 2>/dev/null) || exit 0
[ -n "$payload" ] || exit 0
command -v jq >/dev/null 2>&1 || exit 0

[ "$(jq -r '.hook_event_name // empty' <<<"$payload")" = "Stop" ] || exit 0
[ "$(jq -r '.stop_hook_active // false' <<<"$payload")" = "true" ] && exit 0

root=$(resolve_project_root "$payload")
state=$(fresh_state_json "$root") || exit 0
slug=$(jq -r '.task_slug // empty' <<<"$state" 2>/dev/null)
[ -n "$slug" ] || exit 0

pending=$(jq -r '[(.phase_status // {}) | to_entries[] | select(.value == "pending")] | length' <<<"$state" 2>/dev/null) || exit 0
[ "$pending" = "0" ] || exit 0
[ "$(jq -r '(.phase_status // {}) | length' <<<"$state")" != "0" ] || exit 0

[ -f "${root}/docs/plans/${slug}/05-post-checks.md" ] && exit 0

echo "Every phase of run ${slug} is finished, but Step 4 (post-pipeline checks) has not written docs/plans/${slug}/05-post-checks.md. Run Step 4 now, then Step 5. If the check list is empty, write that file with 'Post-pipeline checks: skipped (empty list).'" >&2
exit 2
