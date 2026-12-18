#!/bin/sh
# Cloudflare's build command: its image has no Deno, so this fetches the flake's version
# (src/app_test.ts keeps the two in step) and writes the site into dist/.
set -eu

DENO_VERSION=2.9.8

tools=$(mktemp -d)
trap 'rm -rf "$tools"' EXIT
curl -fsSL -o "$tools/deno.zip" \
  "https://dl.deno.land/release/v$DENO_VERSION/deno-x86_64-unknown-linux-gnu.zip"
unzip -q "$tools/deno.zip" -d "$tools"
"$tools/deno" run --allow-read --allow-write=dist --allow-env=VSCODE_TEXTMATE_DEBUG src/build.ts
