// SPDX-License-Identifier: AGPL-3.0-only
const { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, net, protocol, session, shell } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { origin, configDir, port } = require('./pairing.cjs')

const scheme = 'mesh-gauge'
const home = `${origin}/`
const assets = path.join(__dirname, 'web')
const wasmWorker = /^assets\/(meshWorker|reWorker|reHelperWorker)-[^/]+\.js$/
const csp = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' data: blob: ws://127.0.0.1:*",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
]

protocol.registerSchemesAsPrivileged([{
  scheme,
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
}])

async function serveAsset(request) {
  const url = new URL(request.url)
  if (url.host !== 'app' || request.method !== 'GET') return new Response(null, { status: 404 })

  let filename
  try {
    filename = path.resolve(assets, `.${decodeURIComponent(url.pathname)}`)
  } catch {
    return new Response(null, { status: 400 })
  }
  const relative = path.relative(assets, filename)
  if (relative.startsWith('..') || path.isAbsolute(relative)) return new Response(null, { status: 404 })
  if (!relative) filename = path.join(assets, 'index.html')

  try {
    const file = await net.fetch(pathToFileURL(filename).href)
    const headers = new Headers(file.headers)
    // Emscripten uses generated JS in these three workers. The document keeps the stricter policy.
    const policy = csp.map((directive) =>
      wasmWorker.test(relative) && directive.startsWith('script-src') ? `${directive} 'unsafe-eval'` : directive)
    headers.set('Content-Security-Policy', policy.join('; '))
    headers.set('X-Content-Type-Options', 'nosniff')
    return new Response(file.body, { status: file.status, headers })
  } catch {
    return new Response(null, { status: 404 })
  }
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 950,
    minWidth: 860,
    minHeight: 600,
    backgroundColor: '#e7e6e1',
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  })
  window.webContents.on('will-navigate', (event) => event.preventDefault())
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url).catch(console.error)
    return { action: 'deny' }
  })
  window.webContents.on('will-prevent-unload', (event) => {
    const choice = dialog.showMessageBoxSync(window, {
      type: 'warning',
      message: 'Close this project without saving?',
      detail: 'Unfinished work may be lost.',
      buttons: ['Keep Open', 'Close Without Saving'],
      defaultId: 0,
      cancelId: 0,
    })
    if (choice === 1) event.preventDefault()
  })
  void window.loadURL(home)
}

function projectButton(name) {
  const window = BrowserWindow.getFocusedWindow()
  if (!window || window.webContents.getURL() !== home) return
  void window.webContents.executeJavaScript(
    `if (!document.querySelector('.modalback')) document.querySelector('[data-test="${name}"]')?.click()`,
    true,
  ).catch(console.error)
}

app.whenReady().then(() => {
  protocol.handle(scheme, serveAsset)
  session.defaultSession.webRequest.onBeforeRequest(({ url }, callback) => {
    const pairingSocket = /^ws:\/\/127\.0\.0\.1:\d+\/$/.test(url)
    callback({ cancel: !pairingSocket && /^(https?|wss?):/.test(url) })
  })
  ipcMain.handle('mesh-gauge:copy-mcp-config', (event) => {
    if (event.senderFrame?.url !== home) throw new Error('Mesh Gauge window required.')
    const command = path.join(process.resourcesPath, 'mesh-gauge-mcp')
    clipboard.writeText(JSON.stringify({ mcpServers: { 'mesh-gauge': { command } } }, null, 2))
  })
  ipcMain.handle('mesh-gauge:mcp-pairing', async (event) => {
    if (event.senderFrame?.url !== home) throw new Error('Mesh Gauge window required.')
    const { loadConfig } = await import('./mcp/src/config.js')
    return { port, token: loadConfig(configDir).token }
  })
  session.defaultSession.on('will-download', (_event, item, contents) => {
    item.setSaveDialogOptions({ title: 'Save from Mesh Gauge' })
    const url = item.getURL()
    contents.send('mesh-gauge:download-started', url)
    item.once('done', (_event, state) => {
      if (!contents.isDestroyed()) contents.send('mesh-gauge:download-finished', url, state)
    })
  })
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' },
    {
      label: 'File',
      submenu: [
        { label: 'New Project', accelerator: 'Cmd+N', click: () => projectButton('new-project') },
        { label: 'Open…', accelerator: 'Cmd+O', click: () => projectButton('load-project') },
        { label: 'Save Project…', accelerator: 'Cmd+S', click: () => projectButton('save-project') },
        { type: 'separator' },
        { role: 'close' },
      ],
    },
    { label: 'Edit', submenu: [{ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { role: 'windowMenu' },
  ]))
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})
