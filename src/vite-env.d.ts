// SPDX-License-Identifier: AGPL-3.0-only
/// <reference types="vite/client" />

/** `version` from package.json, substituted at build time by vite.config.ts.
 *  Read it through src/version.ts rather than here. */
declare const __APP_VERSION__: string

type DesktopDownloadState = 'completed' | 'cancelled' | 'interrupted'

interface Window {
  meshGauge?: {
    trackDownload: (url: string) => Promise<DesktopDownloadState>
    copyMcpConfig: () => Promise<void>
    mcpPairing: () => Promise<{ port: number; token: string }>
  }
}
