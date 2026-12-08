#!/usr/bin/env bash
# Prints the docs directory bundled with the laravel-rust crate this project depends on.
set -euo pipefail

host=$(rustc -vV | awk '/^host:/ { print $2 }')
meta=$(cargo metadata --format-version 1 --offline --filter-platform "$host" 2>/dev/null \
    || cargo metadata --format-version 1 --filter-platform "$host")

manifest=$(jq -r '.workspace_members as $members
    | [.packages[] | select(.name == "laravel-rust" and (.id as $id | $members | index($id) | not))][0].manifest_path // empty' <<<"$meta")

if [ -z "$manifest" ]; then
    echo "laravel-rust package not found in cargo metadata" >&2
    exit 1
fi
printf '%s/docs\n' "$(dirname "$manifest")"
