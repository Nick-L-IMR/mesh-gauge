<!-- SPDX-License-Identifier: AGPL-3.0-only -->

# Mesh Gauge for macOS

Mesh Gauge packages the ScanRuler frontend, mesh workers and CAD kernels in an
offline Apple Silicon app. It can open and save the same `.scanruler` format as
ScanRuler. The desktop build processes model files and stores project recovery on the Mac.
External documentation links open in the system browser.

## Build and run

Install Node.js 22.12 or later and the macOS command line developer tools. From
the source root, run:

```sh
npm ci
bash desktop/build.sh
open 'dist-desktop/Mesh Gauge-darwin-arm64/Mesh Gauge.app'
```

The build downloads the pinned Electron runtime and its packaging tool. The
app is ad hoc signed for local testing. Pass a new output directory as the
first argument to build alongside an existing bundle.

Use the File menu, toolbar or drag and drop to open a scan, a 2D image or a
project. Save Project writes a portable project archive. The associated CAD
kernel and worker assets are separate files in the bundle's Resources directory.

## Pair with an agent

1. In Mesh Gauge, go to **Settings → Agents → Copy MCP Configuration**. Add
   the `mesh-gauge` entry to your client's MCP settings and reload the client.
   Clients that ask for a command can use the absolute path from that entry.
2. Select **Connect Bundled Server** in Mesh Gauge and accept the data-sharing
   prompt. Wait for the app to show **Agent connected**. The agent can then
   call `scanruler_status` and the measurement tools.
3. Select **Disconnect Agent** in the same panel when finished.

The client starts `Mesh Gauge.app/Contents/Resources/mesh-gauge-mcp` over
stdio. The launcher uses the app's bundled runtime and server dependencies.
It listens on `127.0.0.1:7318` for the app and uses a separate per-user pairing
token. Keep the app at the path registered with the MCP client.

The app connects to a helper on this Mac. A remote model provider may receive
files and results that the agent reads.

Based on [ScanRuler](https://github.com/CNCKitchen/ScanRuler) by Stefan Hermann
(CNC Kitchen). Desktop changes are licensed under the [GNU AGPL-3.0-only](../LICENSE).
See the app's About panel for attribution and third-party CAD kernel notices.
