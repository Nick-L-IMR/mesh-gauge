// SPDX-License-Identifier: AGPL-3.0-only
const { homedir } = require('node:os')
const { join } = require('node:path')

const origin = 'mesh-gauge://app'
const configDir = process.env.MESH_GAUGE_MCP_CONFIG_DIR || join(homedir(), 'Library', 'Application Support', 'mesh-gauge-mcp')
const port = Number(process.env.MESH_GAUGE_MCP_PORT || 7318)

module.exports = { origin, configDir, port }
