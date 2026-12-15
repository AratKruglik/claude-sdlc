#!/usr/bin/env bash
# Plain-text status of the active pipeline run: header, one marker line per phase, the cost
# line and any waiting note. Same vocabulary as the band mod (band/model.ts); costs come from
# usage-report.sh. Read-only. Exit 0 always (no run, unreadable or pre-2.0 state print
# "SDLC: no active run"); 3 when jq is missing.
#
# Usage: run-status.sh [--project-root DIR]
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STALE_AFTER_SECONDS=21600

root="."
while [ $# -gt 0 ]; do
    case "$1" in
        --project-root) [ $# -ge 2 ] || { echo "usage: run-status.sh [--project-root DIR]" >&2; exit 2; }; root="$2"; shift 2 ;;
        -h|--help)      echo "usage: run-status.sh [--project-root DIR]"; exit 0 ;;
        *)              echo "usage: run-status.sh [--project-root DIR]" >&2; exit 2 ;;
    esac
done

command -v jq >/dev/null 2>&1 || { echo "run-status.sh: jq is required" >&2; exit 3; }

iso_to_epoch() {
    local ts="$1" bsd
    bsd=$(printf '%s' "$ts" | sed -E 's/\.[0-9]+//; s/Z$/+0000/; s/([+-][0-9]{2}):([0-9]{2})$/\1\2/')
    date -u -d "$ts" +%s 2>/dev/null || date -u -j -f "%Y-%m-%dT%H:%M:%S%z" "$bsd" +%s 2>/dev/null || echo ""
}

no_run() { echo "SDLC: no active run"; exit 0; }

state_file="${root}/.claude/.sdlc-run-active.json"
[ -f "$state_file" ] || no_run
state=$(jq -c 'select(type == "object" and .schema_version == 2)' "$state_file" 2>/dev/null) || no_run
[ -n "$state" ] || no_run

slug=$(jq -r '.task_slug // ""' <<<"$state")
updated=$(jq -r '.updated_at // .started_at // ""' <<<"$state")
# shortcut: an unparsable updated_at gives an empty epoch and the run never shows stale; the orchestrator always writes ISO times, so treat it as stale if hand-edited files show up.
updated_epoch=$(iso_to_epoch "$updated")
stale=false
[ -n "$updated_epoch" ] && [ $(( $(date -u +%s) - updated_epoch )) -gt "$STALE_AFTER_SECONDS" ] && stale=true

usage='null'
if [ -n "$slug" ] && report=$(bash "${SCRIPT_DIR}/usage-report.sh" "$slug" --project-root "$root" 2>/dev/null) \
    && jq -e 'type == "object" and (.dispatches | type == "array")' <<<"$report" >/dev/null 2>&1; then
    usage="$report"
fi

# shortcut: a non-object git_flow, dispatches entry or phase value makes jq fail (rc 5) instead of printing the snapshot; the orchestrator never writes those shapes, so guard each read with type checks if one ever does.
jq -nr --argjson run "$state" --argjson usage "$usage" --argjson stale "$stale" '
def marker: {pending: "·", running: "▶", waiting: "⏸", completed: "✓", failed: "✗", skipped: "–"}[.];
def usd: (. * 100 | round) as $c
    | "$" + (($c / 100 | floor) | tostring) + "." + (("0" + (($c % 100) | tostring)) | .[-2:]);
def phase_label:
    split("/") as $p
    | ({business_analysis: "BA", development: "Dev", database: "DB", qa: "QA", security: "Sec", documentation: "Docs"}[$p[0]] // $p[0]) as $n
    | if ($p | length) > 1 then $n + "/" + $p[1] else $n end;

($run.phase_status | if type == "object" then . else {} end) as $status
| ([$usage.dispatches[]? | select(.nested != true)]) as $dispatches
| ([$run.resolved_phases[]? | if type == "array" then .[] else . end | select(type == "string")]) as $names
| ([$names[] as $n | ([$status | keys[] | select(startswith($n + "/"))]) as $aspects
    | if ($aspects | length) > 0 then $aspects[] else $n end]) as $keys
| ($run.max_total_cost_usd | if type == "number" then . else null end) as $cap
| ($usage.total_cost_usd? | if type == "number" then . else null end) as $total
| ($run.git_flow.branch_name // "") as $branch
| ([$keys[] as $k
    | ([$dispatches[] | select((.phase // "") + (if .aspect then "/" + .aspect else "" end) == $k)]) as $own
    | ($status[$k] // "") as $raw
    | {key: $k,
       st: (if $raw == "completed" or $raw == "failed" or $raw == "skipped" then $raw
           elif any($own[]; .status == "running") then "running"
           elif $raw == "planned" then "waiting"
           elif $raw == "running" then "running"
           else "pending" end),
       costs: [$own[] | .cost_usd | select(type == "number")]}]) as $rows
# The cost-cap prompt sits between two phases: the next one to run is what waits on the reply (band/model.ts phaseRows).
| (if $run.awaiting == "cost_cap" then ($rows | map(.st) | index("pending")) else null end) as $next
| (if $next != null then $rows | .[$next].st = "waiting" else $rows end) as $rows
| "SDLC · \($run.task_slug // "")" + (if $branch != "" then " · \($branch)" else "" end),
  ($rows[] | "  \(.st | marker) \(.key | phase_label)" + (if (.costs | length) > 0 then "  \(.costs | add | usd)" else "" end)),
  (if $total == null then "—" elif $cap == null then ($total | usd) else "\($total | usd) / \($cap | usd)" end),
  (if $run.awaiting == "cost_cap" then "⏸ cost cap reached — reply in chat"
   elif $run.awaiting == "brief" then "⏸ brief interview — reply in chat"
   elif ($status | [.[]] | index("planned")) != null then "⏸ plan ready — reply in chat"
   else empty end),
  (if $stale then "stale — last update \($run.updated_at // $run.started_at)" else empty end)'
