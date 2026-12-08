#!/usr/bin/env bash
# Builds dist/just-marketplace-v<version>.zip containing only the files the
# extension needs. Unzipping it gives a "just-marketplace" folder that can be
# loaded with "Load unpacked", and the same zip can be uploaded to the
# Chrome Web Store.
set -euo pipefail
cd "$(dirname "$0")/.."

version=$(python3 -c 'import json; print(json.load(open("manifest.json"))["version"])')
name="just-marketplace"
out="dist/${name}-v${version}.zip"

rm -rf dist
mkdir -p "dist/${name}"
cp -R manifest.json LICENSE icons popup src "dist/${name}/"
(cd dist && zip -qr "$(basename "$out")" "$name")
rm -rf "dist/${name}"

echo "$out"
