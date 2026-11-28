// SPDX-License-Identifier: AGPL-3.0-only
const { contextBridge, ipcRenderer } = require('electron')

const pending = new Map()
ipcRenderer.on('mesh-gauge:download-started', (_event, url) => {
  const download = pending.get(url)
  if (download) clearTimeout(download.startDeadline)
})
ipcRenderer.on('mesh-gauge:download-finished', (_event, url, state) => {
  const download = pending.get(url)
  if (!download) return
  clearTimeout(download.startDeadline)
  pending.delete(url)
  download.resolve(state)
})

contextBridge.exposeInMainWorld('meshGauge', {
  copyMcpConfig: () => ipcRenderer.invoke('mesh-gauge:copy-mcp-config'),
  mcpPairing: () => ipcRenderer.invoke('mesh-gauge:mcp-pairing'),
  trackDownload(url) {
    return new Promise((resolve) => {
      const startDeadline = setTimeout(() => {
        pending.delete(url)
        resolve('interrupted')
      }, 15_000)
      pending.set(url, { startDeadline, resolve })
    })
  },
})
