#!/usr/bin/env bash
# Fixture-based test harness for detect-stack.sh.
#
# Each case builds a throwaway "plugins root" (a directory of fake stack.md
# files) and/or a throwaway project directory, then asserts on the
# detector's JSON output. Nothing touches the real ~/.claude/plugins/cache
# or ~/.claude/.sdlc-stack-cache — every case passes --plugins-root and, for
# cache-writing cases, --cache-dir explicitly.
#
# Run: bash plugins/sdlc/scripts/test-detect-stack.sh
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DETECT="${SCRIPT_DIR}/detect-stack.sh"
REAL_PLUGINS_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

command -v jq >/dev/null 2>&1 || { echo "SKIP: jq not available"; exit 0; }

TMP_ROOT=$(mktemp -d "${TMPDIR:-/tmp}/sdlc-stack-test.XXXXXX")
trap 'rm -rf "$TMP_ROOT"' EXIT

pass_count=0
fail_count=0

assert_field() {
    local case_name="$1" filter="$2" expected="$3" json="$4"
    local actual
    actual=$(printf '%s' "$json" | jq -r "$filter" 2>/dev/null)
    if [ "$actual" = "$expected" ]; then
        pass_count=$((pass_count + 1))
        printf 'PASS  %-64s %s = %s\n' "$case_name" "$filter" "$actual"
    else
        fail_count=$((fail_count + 1))
        printf 'FAIL  %-64s %s: expected %q, got %q\n' "$case_name" "$filter" "$expected" "$actual"
    fi
}

assert_valid_json() {
    local case_name="$1" json="$2"
    if printf '%s' "$json" | jq . >/dev/null 2>&1; then
        pass_count=$((pass_count + 1))
        printf 'PASS  %-64s valid JSON\n' "$case_name"
    else
        fail_count=$((fail_count + 1))
        printf 'FAIL  %-64s invalid JSON: %s\n' "$case_name" "$json"
    fi
}

run_detect() {
    bash "$DETECT" --repo "$1" --plugins-root "${2:-$REAL_PLUGINS_ROOT}"
}

# ── Case 1: real plugin set, vanilla project (this repo itself) ──
OUT=$(run_detect "$REAL_PLUGINS_ROOT")
assert_valid_json "case1 vanilla project" "$OUT"
assert_field "case1 primary is vanilla" '.primary_profile.stack' "vanilla" "$OUT"
assert_field "case1 no parse errors against real stack.md files" '.parse_errors | length' "0" "$OUT"
assert_field "case1 no aspect ties" '.aspect_ties | length' "0" "$OUT"

# ── Case 2: real plugin set, fake Laravel project → backend+database win ──
REPO="$TMP_ROOT/laravel-repo"
mkdir -p "$REPO"
printf '{"require": {"laravel/framework": "^10.0"}}\n' > "$REPO/composer.json"
OUT=$(run_detect "$REPO")
assert_field "case2 primary is laravel" '.primary_profile.stack' "laravel" "$OUT"
assert_field "case2 backend aspect is laravel" '.active_profiles.backend.stack' "laravel" "$OUT"
assert_field "case2 database aspect is laravel" '.active_profiles.database.stack' "laravel" "$OUT"
assert_field "case2 frontend aspect is empty" '.active_profiles.frontend' "null" "$OUT"

# ── Case 2b: glob file_exists (`**/appsettings.json`) matches a solution layout, not node_modules ──
REPO="$TMP_ROOT/dotnet-repo"
mkdir -p "$REPO/src/Api"
touch "$REPO/App.slnx" "$REPO/src/Api/appsettings.json"
OUT=$(run_detect "$REPO")
assert_field "case2b nested appsettings.json detects aspnet-core" '.active_profiles.backend.stack' "aspnet-core" "$OUT"
REPO="$TMP_ROOT/not-dotnet-repo"
mkdir -p "$REPO/node_modules/pkg"
touch "$REPO/node_modules/pkg/appsettings.json"
OUT=$(run_detect "$REPO")
assert_field "case2b dependency dirs are not searched" '.primary_profile.stack' "vanilla" "$OUT"

# ── Case 2c: Swift / Apple — root-anchored globs keep nested ios/ projects out ──
REPO="$TMP_ROOT/apple-repo"
mkdir -p "$REPO/Orders.xcodeproj"
touch "$REPO/Orders.xcodeproj/project.pbxproj"
printf '// swift-tools-version: 6.0\nlet package = Package(name: "Core", platforms: [.iOS(.v17)])\n' > "$REPO/Package.swift"
OUT=$(run_detect "$REPO")
assert_field "case2c xcodeproj + Package.swift: apple owns backend" '.active_profiles.backend.stack' "apple" "$OUT"
assert_field "case2c xcodeproj + Package.swift: apple owns frontend" '.active_profiles.frontend.stack' "apple" "$OUT"
assert_field "case2c no tie with swift" '.aspect_ties | length' "0" "$OUT"
REPO="$TMP_ROOT/tuist-repo"
mkdir -p "$REPO"
touch "$REPO/Tuist.swift" "$REPO/Project.swift"
OUT=$(run_detect "$REPO")
assert_field "case2c Tuist manifest detects apple" '.primary_profile.stack' "apple" "$OUT"
REPO="$TMP_ROOT/xcodegen-repo"
mkdir -p "$REPO"
printf 'name: Orders\ntargets:\n  Orders:\n    type: application\n    platform: iOS\n' > "$REPO/project.yml"
OUT=$(run_detect "$REPO")
assert_field "case2c XcodeGen project.yml detects apple" '.primary_profile.stack' "apple" "$OUT"
REPO="$TMP_ROOT/not-xcodegen-repo"
mkdir -p "$REPO"
printf 'name: docs\nnav:\n  - index.md\n' > "$REPO/project.yml"
OUT=$(run_detect "$REPO")
assert_field "case2c unrelated project.yml stays vanilla" '.primary_profile.stack' "vanilla" "$OUT"
REPO="$TMP_ROOT/vapor-repo"
mkdir -p "$REPO"
printf '// swift-tools-version: 6.0\nlet package = Package(name: "Api", platforms: [.macOS(.v13)])\n' > "$REPO/Package.swift"
OUT=$(run_detect "$REPO")
assert_field "case2c Vapor package resolves to swift" '.active_profiles.backend.stack' "swift" "$OUT"
assert_field "case2c Vapor package has no frontend" '.active_profiles.frontend' "null" "$OUT"
REPO="$TMP_ROOT/flutter-ios-repo"
mkdir -p "$REPO/ios/Runner.xcodeproj" "$REPO/ios/Runner.xcworkspace"
touch "$REPO/ios/Runner.xcodeproj/project.pbxproj"
printf 'name: app\ndependencies:\n  flutter:\n    sdk: flutter\n' > "$REPO/pubspec.yaml"
OUT=$(run_detect "$REPO")
assert_field "case2c Flutter ios/ project: flutter owns backend" '.active_profiles.backend.stack' "flutter" "$OUT"
assert_field "case2c Flutter ios/ project: flutter owns frontend" '.active_profiles.frontend.stack' "flutter" "$OUT"
assert_field "case2c Flutter ios/ project: no ties" '.aspect_ties | length' "0" "$OUT"
REPO="$TMP_ROOT/rn-ios-repo"
mkdir -p "$REPO/ios/App.xcodeproj" "$REPO/ios/App.xcworkspace"
printf '{"dependencies": {"react-native": "0.82.0", "react": "19.1.0"}}\n' > "$REPO/package.json"
OUT=$(run_detect "$REPO")
assert_field "case2c React Native ios/ project: rn owns frontend" '.active_profiles.frontend.stack' "react-native" "$OUT"
assert_field "case2c React Native ios/ project: apple not matched" '[.matched_profiles[]? | (.stack? // .)] | index("apple")' "null" "$OUT"

# ── Case 3: Laravel + Inertia/Vue → full-stack fan-out ──
REPO="$TMP_ROOT/laravel-inertia-vue-repo"
mkdir -p "$REPO"
printf '{"require": {"laravel/framework": "^10.0"}}\n' > "$REPO/composer.json"
printf '{"dependencies": {"@inertiajs/vue3": "^1.0.0"}}\n' > "$REPO/package.json"
OUT=$(run_detect "$REPO")
assert_field "case3 backend is laravel" '.active_profiles.backend.stack' "laravel" "$OUT"
assert_field "case3 frontend is inertia-vue" '.active_profiles.frontend.stack' "inertia-vue" "$OUT"

# ── Case 3b: Laravel for Rust / Go + Inertia React; look-alike crates and the framework repo stay out ──
REPO="$TMP_ROOT/laravel-rust-repo"
mkdir -p "$REPO"
printf '[package]\nname = "app"\n\n[dependencies]\nlaravel-rust = { version = "0.2", features = ["database-postgres"] }\n' > "$REPO/Cargo.toml"
printf '{"dependencies": {"@inertiajs/react": "^3.0.0", "react": "^19.0.0"}}\n' > "$REPO/package.json"
OUT=$(run_detect "$REPO")
assert_field "case3b backend is laravel-rust" '.active_profiles.backend.stack' "laravel-rust" "$OUT"
assert_field "case3b frontend is inertia-react" '.active_profiles.frontend.stack' "inertia-react" "$OUT"
assert_field "case3b no ties" '.aspect_ties | length' "0" "$OUT"
REPO="$TMP_ROOT/laravel-rust-table-repo"
mkdir -p "$REPO"
printf '[package]\nname = "app"\n\n[dependencies.laravel-rust]\nversion = "0.2"\n' > "$REPO/Cargo.toml"
OUT=$(run_detect "$REPO")
assert_field "case3b [dependencies.laravel-rust] table detects laravel-rust" '.primary_profile.stack' "laravel-rust" "$OUT"
REPO="$TMP_ROOT/laravel-rust-addon-repo"
mkdir -p "$REPO"
printf '[package]\nname = "laravel-rust-teams"\n\n[dependencies]\nlaravel-rust-admin = "0.1"\n' > "$REPO/Cargo.toml"
OUT=$(run_detect "$REPO")
assert_field "case3b look-alike crates stay vanilla" '.primary_profile.stack' "vanilla" "$OUT"
REPO="$TMP_ROOT/laravel-go-repo"
mkdir -p "$REPO"
printf 'module app\n\ngo 1.26\n\nrequire (\n\tgo.laravel.com v0.3.0\n)\n' > "$REPO/go.mod"
printf '{"dependencies": {"@inertiajs/react": "^3.0.0", "react": "^19.0.0"}}\n' > "$REPO/package.json"
OUT=$(run_detect "$REPO")
assert_field "case3b backend is laravel-go" '.active_profiles.backend.stack' "laravel-go" "$OUT"
assert_field "case3b go frontend is inertia-react" '.active_profiles.frontend.stack' "inertia-react" "$OUT"
REPO="$TMP_ROOT/laravel-go-framework-repo"
mkdir -p "$REPO"
printf 'module go.laravel.com\n\ngo 1.26\n' > "$REPO/go.mod"
OUT=$(run_detect "$REPO")
assert_field "case3b the framework module itself stays vanilla" '.primary_profile.stack' "vanilla" "$OUT"

# ── Case 4: fabricated aspect tie → must be recorded, not silently resolved ──
FAKE_ROOT="$TMP_ROOT/fake-plugins"
mkdir -p "$FAKE_ROOT/fakea" "$FAKE_ROOT/fakeb"
cat > "$FAKE_ROOT/fakea/stack.md" <<'EOF'
---
stack: fakea
aspects: [backend]
priority: 100
detect:
  any: ["*"]
---
Fake A
EOF
cat > "$FAKE_ROOT/fakeb/stack.md" <<'EOF'
---
stack: fakeb
aspects: [backend]
priority: 100
detect:
  any: ["*"]
---
Fake B
EOF
REPO="$TMP_ROOT/tie-repo"
mkdir -p "$REPO"
OUT=$(run_detect "$REPO" "$FAKE_ROOT")
assert_field "case4 backend aspect left unresolved" '.active_profiles.backend' "null" "$OUT"
assert_field "case4 tie recorded (2 names)" '.aspect_ties.backend | length' "2" "$OUT"
assert_field "case4 tie contains fakea" '.aspect_ties.backend | index("fakea") != null' "true" "$OUT"
assert_field "case4 tie contains fakeb" '.aspect_ties.backend | index("fakeb") != null' "true" "$OUT"
assert_field "case4 primary still resolvable (alphabetical tiebreak)" '.primary_profile.stack' "fakea" "$OUT"

# ── Case 5: malformed stack.md → skipped with a parse_errors entry, not a crash ──
BAD_ROOT="$TMP_ROOT/bad-plugins"
mkdir -p "$BAD_ROOT/broken"
cat > "$BAD_ROOT/broken/stack.md" <<'EOF'
---
stack: broken
priority: not-a-number
detect:
  nonsense
---
Broken profile with no usable detect block.
EOF
REPO="$TMP_ROOT/bad-repo"
mkdir -p "$REPO"
OUT=$(run_detect "$REPO" "$BAD_ROOT")
assert_valid_json "case5 malformed stack.md still produces valid JSON" "$OUT"
assert_field "case5 no match crash — primary is null" '.primary_profile' "null" "$OUT"
assert_field "case5 parse_errors recorded" '.parse_errors | length' "1" "$OUT"

# ── Case 6: no plugins root at all → empty scan, no crash ──
EMPTY_ROOT="$TMP_ROOT/empty-plugins"
mkdir -p "$EMPTY_ROOT"
REPO="$TMP_ROOT/empty-repo"
mkdir -p "$REPO"
OUT=$(run_detect "$REPO" "$EMPTY_ROOT")
assert_valid_json "case6 empty plugins root" "$OUT"
assert_field "case6 stack_md_scanned is 0" '.stack_md_scanned' "0" "$OUT"
assert_field "case6 primary is null" '.primary_profile' "null" "$OUT"

# ── Case 7: --write-cache writes a JSON file under --cache-dir, keyed by repo hash ──
CACHE_DIR="$TMP_ROOT/cache-dir"
REPO="$TMP_ROOT/cache-write-repo"
mkdir -p "$REPO"
bash "$DETECT" --repo "$REPO" --plugins-root "$REAL_PLUGINS_ROOT" --cache-dir "$CACHE_DIR" --write-cache >/dev/null
CACHE_FILE_COUNT=$(find "$CACHE_DIR" -name '*.json' | wc -l | tr -d ' ')
if [ "$CACHE_FILE_COUNT" = "1" ]; then
    pass_count=$((pass_count + 1)); printf 'PASS  %-64s exactly one cache file written\n' "case7 write-cache"
else
    fail_count=$((fail_count + 1)); printf 'FAIL  %-64s expected 1 cache file, found %s\n' "case7 write-cache" "$CACHE_FILE_COUNT"
fi
CACHE_FILE=$(find "$CACHE_DIR" -name '*.json' | head -1)
if [ -n "$CACHE_FILE" ]; then
    assert_field "case7 cache file has schema_version" '.schema_version' "1" "$(cat "$CACHE_FILE")"
fi

echo
echo "=== ${pass_count} passed, ${fail_count} failed ==="
[ "$fail_count" -eq 0 ]
