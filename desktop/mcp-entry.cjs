// SPDX-License-Identifier: AGPL-3.0-only
const { spawn } = require('node:child_process')
const { resolve } = require('node:path')
const { origin, configDir, port } = require('./pairing.cjs')

const bundle = resolve(__dirname, '../../..')
function openPage() {
  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE
  return new Promise((done) => {
    const opener = spawn('/usr/bin/open', ['-a', bundle], { env, stdio: 'ignore' })
    opener.once('error', () => done(false))
    opener.once('exit', (code) => done(code === 0))
  })
}

// Keep the desktop connector separate from the browser connector.
process.env.SCANRULER_MCP_CONFIG_DIR = configDir
process.env.SCANRULER_MCP_HOST = '127.0.0.1'
process.env.SCANRULER_MCP_PORT = String(port)
delete process.env.SCANRULER_MCP_TOKEN
delete process.env.SCANRULER_ENGINE

import('./mcp/src/main.js')
  .then(({ main }) => main([...process.argv.slice(2), '--no-update'], { desktop: { origin, openPage } }))
  .catch((error) => {
    process.stderr.write(`[mesh-gauge-mcp] ${error.message}\n`)
    process.exitCode = 2
  })
