export const COMPONENT_CONFIGS = {
  client: {
    label: 'Client',
    icon: '👤',
    description: 'End user or external service making requests',
    color: { bg: '#3d1515', border: '#7f2020', text: '#fca5a5', badge: '#ef4444' },
    defaults: { capacity: 9999, latency: 0, hitRate: 0, replicas: 1 },
    category: 'ingress',
  },
  lb: {
    label: 'Load Balancer',
    icon: '⚖️',
    description: 'Distributes traffic across multiple upstream servers',
    color: { bg: '#0c2340', border: '#1e4d8c', text: '#93c5fd', badge: '#3b82f6' },
    defaults: { capacity: 50000, latency: 2, hitRate: 0, replicas: 1 },
    category: 'network',
  },
  cache: {
    label: 'Cache',
    icon: '⚡',
    description: 'In-memory store (Redis/Memcached) — reduces DB load',
    color: { bg: '#1a2e0d', border: '#3a6318', text: '#86efac', badge: '#22c55e' },
    defaults: { capacity: 100000, latency: 1, hitRate: 0.8, replicas: 1 },
    category: 'storage',
  },
  queue: {
    label: 'Message Queue',
    icon: '📬',
    description: 'Async buffer (Kafka/RabbitMQ) — decouples producers & consumers',
    color: { bg: '#2d1c05', border: '#6d3e0e', text: '#fcd34d', badge: '#f59e0b' },
    defaults: { capacity: 1000000, latency: 5, hitRate: 0, replicas: 1 },
    category: 'messaging',
  },
  svc: {
    label: 'Service',
    icon: '⚙️',
    description: 'Application microservice handling business logic',
    color: { bg: '#062018', border: '#0e5438', text: '#6ee7b7', badge: '#10b981' },
    defaults: { capacity: 500, latency: 30, hitRate: 0, replicas: 1 },
    category: 'compute',
  },
  db: {
    label: 'Database',
    icon: '🗄️',
    description: 'Persistent data store (PostgreSQL/MySQL/MongoDB)',
    color: { bg: '#1a1540', border: '#3d338c', text: '#c4b5fd', badge: '#8b5cf6' },
    defaults: { capacity: 200, latency: 50, hitRate: 0, replicas: 1 },
    category: 'storage',
  },
  cdn: {
    label: 'CDN',
    icon: '🌐',
    description: 'Content delivery network — serves static assets at edge',
    color: { bg: '#1a1030', border: '#4a3070', text: '#d8b4fe', badge: '#a855f7' },
    defaults: { capacity: 500000, latency: 1, hitRate: 0.95, replicas: 1 },
    category: 'network',
  },
}

export const SCENARIOS = [
  {
    id: 'basic-web',
    name: 'Basic Web App',
    description: 'Classic 3-tier: Client → LB → Service → DB',
    icon: '🌐',
    nodes: [
      { id: 'client-1', type: 'client', position: { x: 80, y: 200 }, data: { type: 'client' } },
      { id: 'lb-1',     type: 'lb',     position: { x: 280, y: 200 }, data: { type: 'lb' } },
      { id: 'svc-1',    type: 'svc',    position: { x: 480, y: 200 }, data: { type: 'svc' } },
      { id: 'db-1',     type: 'db',     position: { x: 680, y: 200 }, data: { type: 'db' } },
    ],
    edges: [
      { id: 'e1', source: 'client-1', target: 'lb-1', animated: true },
      { id: 'e2', source: 'lb-1',     target: 'svc-1', animated: true },
      { id: 'e3', source: 'svc-1',    target: 'db-1', animated: true },
    ],
  },
  {
    id: 'cached-api',
    name: 'Cached API',
    description: 'Add a Redis cache layer to reduce database pressure',
    icon: '⚡',
    nodes: [
      { id: 'client-1', type: 'client', position: { x: 80,  y: 250 }, data: { type: 'client' } },
      { id: 'lb-1',     type: 'lb',     position: { x: 280, y: 250 }, data: { type: 'lb' } },
      { id: 'cache-1',  type: 'cache',  position: { x: 480, y: 120 }, data: { type: 'cache' } },
      { id: 'svc-1',    type: 'svc',    position: { x: 480, y: 380 }, data: { type: 'svc' } },
      { id: 'db-1',     type: 'db',     position: { x: 700, y: 250 }, data: { type: 'db' } },
    ],
    edges: [
      { id: 'e1', source: 'client-1', target: 'lb-1',    animated: true },
      { id: 'e2', source: 'lb-1',     target: 'cache-1', animated: true },
      { id: 'e3', source: 'lb-1',     target: 'svc-1',   animated: true },
      { id: 'e4', source: 'cache-1',  target: 'db-1',    animated: true },
      { id: 'e5', source: 'svc-1',    target: 'db-1',    animated: true },
    ],
  },
  {
    id: 'event-driven',
    name: 'Event-Driven',
    description: 'Async processing via Kafka queue',
    icon: '📬',
    nodes: [
      { id: 'client-1', type: 'client', position: { x: 80,  y: 250 }, data: { type: 'client' } },
      { id: 'lb-1',     type: 'lb',     position: { x: 280, y: 250 }, data: { type: 'lb' } },
      { id: 'svc-1',    type: 'svc',    position: { x: 480, y: 250 }, data: { type: 'svc' } },
      { id: 'queue-1',  type: 'queue',  position: { x: 680, y: 250 }, data: { type: 'queue' } },
      { id: 'svc-2',    type: 'svc',    position: { x: 880, y: 150 }, data: { type: 'svc' } },
      { id: 'svc-3',    type: 'svc',    position: { x: 880, y: 350 }, data: { type: 'svc' } },
      { id: 'db-1',     type: 'db',     position: { x: 1080,y: 250 }, data: { type: 'db' } },
    ],
    edges: [
      { id: 'e1', source: 'client-1', target: 'lb-1',    animated: true },
      { id: 'e2', source: 'lb-1',     target: 'svc-1',   animated: true },
      { id: 'e3', source: 'svc-1',    target: 'queue-1', animated: true },
      { id: 'e4', source: 'queue-1',  target: 'svc-2',   animated: true },
      { id: 'e5', source: 'queue-1',  target: 'svc-3',   animated: true },
      { id: 'e6', source: 'svc-2',    target: 'db-1',    animated: true },
      { id: 'e7', source: 'svc-3',    target: 'db-1',    animated: true },
    ],
  },
]

export const UTIL_COLOR = (util) => {
  if (util > 0.9) return '#ef4444'
  if (util > 0.7) return '#f59e0b'
  return '#22c55e'
}
