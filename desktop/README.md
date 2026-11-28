<!-- SPDX-License-Identifier: AGPL-3.0-only -->

# Mesh Gauge for macOS

Mesh Gauge packages the ScanRuler frontend, mesh workers and CAD kernels in an
offline Apple Silicon app. It can open and save the same `.scanruler` format as
ScanRuler. The desktop build keeps model files and project recovery on the Mac.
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

Based on [ScanRuler](https://github.com/CNCKitchen/ScanRuler) by Stefan Hermann
(CNC Kitchen). Desktop changes are licensed under the [GNU AGPL-3.0-only](../LICENSE).
See the app's About panel for attribution and third-party CAD kernel notices.
