import { EventEmitter } from 'events'

const COMPONENT_DEFAULTS = {
  client: { capacity: 999999, latency: 0,  hitRate: 0,    replicas: 1 },
  lb:     { capacity: 50000,  latency: 2,  hitRate: 0,    replicas: 1 },
  cache:  { capacity: 100000, latency: 1,  hitRate: 0.8,  replicas: 1 },
  queue:  { capacity: 1000000,latency: 5,  hitRate: 0,    replicas: 1 },
  svc:    { capacity: 500,    latency: 30, hitRate: 0,    replicas: 1 },
  db:     { capacity: 200,    latency: 50, hitRate: 0,    replicas: 1 },
  cdn:    { capacity: 500000, latency: 1,  hitRate: 0.95, replicas: 1 },
}

function getBottleneckSuggestion(type) {
  const map = {
    db:    'Database saturated — add read replicas or a cache layer.',
    svc:   'Service overloaded — scale horizontally or optimise hot paths.',
    cache: 'Cache at capacity — increase memory or shard instances.',
    queue: 'Queue backing up — add consumers or increase partitions.',
    lb:    'Load balancer bottleneck — try DNS round-robin or add a second LB.',
    cdn:   'CDN saturated — raise cache TTL or add a second CDN provider.',
  }
  return map[type] || 'Component overloaded — consider scaling horizontally.'
}

export class SimulationEngine extends EventEmitter {
  constructor({ nodes, edges, rps = 200 }) {
    super()
    this.nodes = nodes
    this.edges = edges
    this.rps = rps
    this.tick = 0
    this._interval = null
  }

  setRps(rps) { this.rps = rps }
  updateGraph({ nodes, edges }) { this.nodes = nodes; this.edges = edges }

  start(intervalMs = 300) {
    if (this._interval) return
    this._interval = setInterval(() => this._tick(), intervalMs)
  }

  stop() {
    if (this._interval) { clearInterval(this._interval); this._interval = null }
  }

  _tick() {
    this.tick++
    const wave = this.rps * (1 + 0.12 * Math.sin(this.tick * 0.35))
    const nodeResults = {}
    const visited = new Set()

    // Build inbound map
    const inbound = {}
    this.nodes.forEach(n => { inbound[n.id] = [] })
    this.edges.forEach(e => { if (inbound[e.target] != null) inbound[e.target].push(e.source) })

    const propagate = (nodeId, incomingLoad) => {
      const node = this.nodes.find(n => n.id === nodeId)
      if (!node) return

      const defaults = COMPONENT_DEFAULTS[node.data?.type] || COMPONENT_DEFAULTS.svc
      const cfg = { ...defaults, ...(node.data?.config || {}) }
      const type = node.data?.type

      let load = type === 'client' ? wave : incomingLoad
      if (type === 'cache' || type === 'cdn') load *= (1 - (cfg.hitRate || 0))

      const capacity = cfg.capacity * (cfg.replicas || 1)
      const util = Math.min(1, load / capacity)
      const queueDepth = util > 0.85 ? Math.round((util - 0.85) * capacity * 3) : 0
      const latency = cfg.latency * (1 + Math.pow(util, 3) * 8)
      const errorRate = util > 0.9 ? Math.pow((util - 0.9) * 10, 2) * 0.15 : 0
      const errors = Math.round(load * errorRate)

      nodeResults[nodeId] = {
        load: Math.round(load),
        util: +util.toFixed(3),
        queueDepth,
        latency: Math.round(latency),
        isBottleneck: util > 0.88,
        errors,
      }

      this.edges
        .filter(e => e.source === nodeId)
        .forEach(e => {
          if (!visited.has(e.target)) {
            visited.add(e.target)
            propagate(e.target, load * (1 - errorRate))
          }
        })
    }

    // Start from sources
    const sources = this.nodes.filter(n => inbound[n.id]?.length === 0)
    sources.forEach(n => { visited.add(n.id); propagate(n.id, wave) })

    // Aggregate metrics
    const active = this.nodes.filter(n => (nodeResults[n.id]?.load || 0) > 0)
    const avgLatency = active.length
      ? Math.round(active.reduce((s, n) => s + nodeResults[n.id].latency, 0) / active.length)
      : 0
    const totalErrors = this.nodes.reduce((s, n) => s + (nodeResults[n.id]?.errors || 0), 0)
    const errorRate = wave > 0 ? +((totalErrors / wave) * 100).toFixed(1) : 0
    const throughput = Math.round(wave - totalErrors)

    const bottlenecks = this.nodes
      .filter(n => nodeResults[n.id]?.isBottleneck)
      .map(n => ({
        id: n.id,
        type: n.data?.type,
        message: getBottleneckSuggestion(n.data?.type),
      }))

    this.emit('tick', {
      tick: this.tick,
      nodeResults,
      metrics: { avgLatency, throughput, errorRate, rps: Math.round(wave) },
      bottlenecks,
    })
  }
}
