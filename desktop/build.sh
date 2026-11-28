#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."

output="${1:-dist-desktop}"
if [[ -e "$output/Mesh Gauge-darwin-arm64" ]]; then
  printf 'A build already exists in %s. Pass a new output directory.\n' "$output" >&2
  exit 1
fi
mkdir -p "$output"
build="$(mktemp -d "$output/build.XXXXXX")"
stage="$build/app"
iconset="$build/MeshGauge.iconset"
mkdir "$stage" "$iconset"

swift desktop/icon.swift "$iconset"
iconutil -c icns "$iconset" -o "$build/MeshGauge.icns"

VITE_MESH_GAUGE=1 npm run build -- --outDir "$build/web"
rsync -r --exclude=/scanruler-mark.svg --exclude=/favicon.svg --exclude=/favicon.ico --exclude=/_headers "$build/web/" "$stage/web/"
cp LICENSE "$stage/"
cp desktop/main.cjs desktop/preload.cjs desktop/pairing.cjs desktop/mcp-entry.cjs "$stage/"
mkdir "$stage/mcp"
cp mcp/package.json mcp/package-lock.json mcp/LICENSE "$stage/mcp/"
cp -R mcp/src "$stage/mcp/"
npm --prefix "$stage/mcp" ci --omit=dev --no-audit --no-fund
node --input-type=module - "$stage" <<'JS'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const { version, license } = JSON.parse(readFileSync('package.json', 'utf8'))
writeFileSync(join(process.argv[2], 'package.json'), JSON.stringify({
  name: 'mesh-gauge',
  productName: 'Mesh Gauge',
  main: 'main.cjs',
  version,
  license,
}))
JS

npm exec --yes --package=@electron/packager@20.3.1 -- electron-packager "$stage" 'Mesh Gauge' \
  --platform=darwin --arch=arm64 --electron-version=45.5.0 --out="$output" \
  --app-bundle-id=org.mesh-gauge.desktop --icon="$build/MeshGauge.icns" --no-asar --no-prune \
  --extra-resource=desktop/mesh-gauge-mcp

app="$output/Mesh Gauge-darwin-arm64/Mesh Gauge.app"
# Packager strips the original bundle resource seals. Sign the nested code
# and then the app without Team ID validation, which ad hoc builds lack.
for code in "$app"/Contents/Frameworks/*.framework "$app"/Contents/Frameworks/*.app "$app"; do
  codesign --force --sign - "$code"
done
codesign --verify --deep --strict "$app"
