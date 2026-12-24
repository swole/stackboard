#!/usr/bin/env sh
# Makes the two AMO uploads from a clean export of HEAD (Firefox port):
#   sh firefox/package.sh [output dir]      (default: web-ext-artifacts)
# 1. stackboard-firefox-<version>-source.zip: the files BUILD.md builds from, straight from git.
# 2. stackboard-firefox-<version>.zip: the add-on, built from those same files in an empty folder.
# Building from the export, never the working tree, is what makes the reviewers' rebuild identical:
# Tailwind CSS scans the project folder for class names, so files outside the export (site/,
# tests/e2e.mjs) would add CSS rules the reviewers' build doesn't have.
set -eu
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./package.json').version")
OUT=${1:-web-ext-artifacts}
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
PATHS="BUILD.md LICENSE .gitignore manifest.config.ts manifest.firefox.ts vite.config.ts vite.firefox.config.ts newtab.html popup.html race.html package.json package-lock.json tsconfig.json src public firefox tests/firefox.test.ts tests/firefox-lib.test.ts"
[ -z "$(git status --porcelain -- $PATHS)" ] || { echo "Uncommitted changes in the source files: commit them first."; exit 1; }
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

git archive --format=zip -o "$OUT/stackboard-firefox-$VERSION-source.zip" HEAD $PATHS
git archive --format=tar HEAD $PATHS | tar -x -C "$WORK"
(cd "$WORK" && npm ci --no-audit --no-fund && npm run build:firefox)
(cd "$WORK" && npx --yes esbuild tests/firefox.test.ts --bundle --platform=node --format=esm --outfile=firefox-test.mjs --log-level=warning && node firefox-test.mjs)
(cd "$WORK" && npx --yes esbuild tests/firefox-lib.test.ts --bundle --platform=node --format=esm --outfile=firefox-lib-test.mjs --log-level=warning && node firefox-lib-test.mjs)
npx --yes web-ext@10.8.0 lint --source-dir "$WORK/dist-firefox"
npx --yes web-ext@10.8.0 build --source-dir "$WORK/dist-firefox" --artifacts-dir "$OUT" --filename "stackboard-firefox-$VERSION.zip" --overwrite-dest
echo "Add-on: $OUT/stackboard-firefox-$VERSION.zip"
echo "Source: $OUT/stackboard-firefox-$VERSION-source.zip (commit $(git rev-parse --short HEAD))"
