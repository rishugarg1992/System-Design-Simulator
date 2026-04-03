import express from 'express'
import { createServer } from 'http'
import { WebSocketServer } from 'ws'
import cors from 'cors'
import { v4 as uuidv4 } from 'uuid'
import { SimulationEngine } from './simulation.js'

const app = express()
const server = createServer(app)
const wss = new WebSocketServer({ server, path: '/ws' })

app.use(cors())
app.use(express.json())

// ── Connected clients ──────────────────────────────────────────────────────
const clients = new Map()          // clientId → ws
const sessions = new Map()         // sessionId → { nodes, edges, engine }

// ── Broadcast to all clients in a session ─────────────────────────────────
function broadcast(sessionId, data, excludeId = null) {
  const msg = JSON.stringify(data)
  for (const [clientId, ws] of clients) {
    const client = sessions.get(clientId)
    if (client?.sessionId === sessionId && clientId !== excludeId && ws.readyState === 1) {
      ws.send(msg)
    }
  }
}

// ── REST endpoints ─────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', clients: clients.size }))

app.post('/api/session', (req, res) => {
  const sessionId = uuidv4()
  sessions.set(sessionId, { nodes: [], edges: [], engine: null })
  res.json({ sessionId })
})

// ── WebSocket connection ───────────────────────────────────────────────────
wss.on('connection', (ws) => {
  const clientId = uuidv4()
  clients.set(clientId, ws)
  let sessionId = null
  let engine = null

  console.log(`[WS] Client connected: ${clientId} (total: ${clients.size})`)

  ws.send(JSON.stringify({ type: 'connected', clientId }))

  ws.on('message', (raw) => {
    let msg
    try { msg = JSON.parse(raw) } catch { return }

    switch (msg.type) {

      case 'join': {
        sessionId = msg.sessionId || uuidv4()
        if (!sessions.has(sessionId)) {
          sessions.set(sessionId, { nodes: [], edges: [] })
        }
        const session = sessions.get(sessionId)
        ws.send(JSON.stringify({ type: 'session_state', sessionId, nodes: session.nodes, edges: session.edges }))
        break
      }

      case 'update_graph': {
        if (!sessionId) break
        const session = sessions.get(sessionId)
        if (!session) break
        session.nodes = msg.nodes || session.nodes
        session.edges = msg.edges || session.edges
        broadcast(sessionId, { type: 'graph_updated', nodes: session.nodes, edges: session.edges }, clientId)
        break
      }

      case 'start_sim': {
        if (!sessionId) break
        const session = sessions.get(sessionId)
        if (!session || engine) break

        const { rps = 200 } = msg
        engine = new SimulationEngine({ nodes: session.nodes, edges: session.edges, rps })

        engine.on('tick', (result) => {
          const payload = JSON.stringify({ type: 'sim_tick', ...result })
          for (const [id, client] of clients) {
            if (client.readyState === 1) client.send(payload)
          }
        })

        engine.start()
        broadcast(sessionId, { type: 'sim_started', rps })
        break
      }

      case 'update_rps': {
        if (engine) engine.setRps(msg.rps)
        break
      }

      case 'stop_sim': {
        if (engine) { engine.stop(); engine = null }
        if (sessionId) broadcast(sessionId, { type: 'sim_stopped' })
        break
      }

      default:
        break
    }
  })

  ws.on('close', () => {
    clients.delete(clientId)
    if (engine) { engine.stop(); engine = null }
    console.log(`[WS] Client disconnected: ${clientId} (total: ${clients.size})`)
  })

  ws.on('error', (err) => console.error(`[WS] Error for ${clientId}:`, err.message))
})

// ── Start server ───────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000
server.listen(PORT, () => {
  console.log(`\n🚀 System Design Simulator server running`)
  console.log(`   HTTP  → http://localhost:${PORT}`)
  console.log(`   WS    → ws://localhost:${PORT}/ws`)
  console.log(`   Health→ http://localhost:${PORT}/api/health\n`)
})
