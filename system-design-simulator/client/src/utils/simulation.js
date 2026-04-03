import { COMPONENT_CONFIGS } from './constants.js'

/**
 * Pure simulation engine — runs entirely client-side.
 * The server WebSocket version mirrors this logic for multi-user sync.
 */
export function runSimulationTick({ nodes, edges, rps, tick }) {
  const nodeMap = {}
  const results = {}

  // Build adjacency: inbound edges per node
  nodes.forEach(n => {
    nodeMap[n.id] = {
      ...n,
      cfg: { ...COMPONENT_CONFIGS[n.data.type].defaults, ...(n.data.config || {}) },
      inbound: [],
    }
    results[n.id] = { load: 0, util: 0, queueDepth: 0, latency: 0, isBottleneck: false, errors: 0 }
  })
  edges.forEach(e => {
    if (nodeMap[e.target]) nodeMap[e.target].inbound.push(e.source)
  })

  // BFS from sources (nodes with no inbound edges)
  const visited = new Set()
  const queue = nodes.filter(n => nodeMap[n.id].inbound.length === 0).map(n => n.id)

  // Wave variation: adds realism
  const wave = rps * (1 + 0.12 * Math.sin(tick * 0.35))

  const propagate = (nodeId, incomingLoad) => {
    const node = nodeMap[nodeId]
    if (!node) return
    const cfg = node.cfg
    const type = node.data.type

    let load = type === 'client' ? wave : incomingLoad

    // Cache hit-rate reduction
    if (type === 'cache') load = load * (1 - (cfg.hitRate || 0))
    // CDN hit-rate reduction
    if (type === 'cdn') load = load * (1 - (cfg.hitRate || 0))

    const capacity = cfg.capacity * (cfg.replicas || 1)
    const util = Math.min(1, load / capacity)
    const queueDepth = util > 0.85 ? Math.round((util - 0.85) * capacity * 3) : 0

    // Latency grows exponentially under load
    const latency = cfg.latency * (1 + Math.pow(util, 3) * 8)

    // Error rate: spikes sharply above 90% util
    const errorRate = util > 0.9 ? Math.pow((util - 0.9) * 10, 2) * 0.15 : 0
    const errors = load * errorRate

    results[nodeId] = {
      load: Math.round(load),
      util: +util.toFixed(3),
      queueDepth,
      latency: Math.round(latency),
      isBottleneck: util > 0.88,
      errors: Math.round(errors),
    }

    // Propagate to downstream nodes
    const downstreamEdges = edges.filter(e => e.source === nodeId)
    downstreamEdges.forEach(e => {
      if (!visited.has(e.target)) {
        visited.add(e.target)
        propagate(e.target, load * (1 - errorRate))
      }
    })
  }

  queue.forEach(id => {
    visited.add(id)
    propagate(id, wave)
  })

  // Aggregate metrics
  const activeNodes = nodes.filter(n => results[n.id].load > 0)
  const totalLatency = activeNodes.reduce((s, n) => s + results[n.id].latency, 0)
  const avgLatency = activeNodes.length ? Math.round(totalLatency / activeNodes.length) : 0
  const totalErrors = nodes.reduce((s, n) => s + results[n.id].errors, 0)
  const errorRate = wave > 0 ? +((totalErrors / wave) * 100).toFixed(1) : 0
  const throughput = Math.round(wave - totalErrors)
  const bottlenecks = nodes.filter(n => results[n.id].isBottleneck).map(n => n.id)

  return { nodeResults: results, metrics: { avgLatency, throughput, errorRate, rps: Math.round(wave) }, bottlenecks }
}

/**
 * Generate a human-readable suggestion when bottlenecks are detected.
 */
export function getBottleneckSuggestion(nodeType) {
  const suggestions = {
    db:    '🗄️  Database is saturated — consider read replicas, connection pooling, or adding a cache layer.',
    svc:   '⚙️  Service is overloaded — add horizontal replicas or optimize endpoint logic.',
    cache: '⚡ Cache is at capacity — scale up memory or shard across instances.',
    queue: '📬 Queue is backing up — add more consumers or increase partition count.',
    lb:    '⚖️  Load balancer is a bottleneck — use DNS round-robin or add a second LB.',
    cdn:   '🌐 CDN saturated — increase edge cache TTL or add a second CDN provider.',
  }
  return suggestions[nodeType] || 'Component is overloaded — consider scaling horizontally.'
}
