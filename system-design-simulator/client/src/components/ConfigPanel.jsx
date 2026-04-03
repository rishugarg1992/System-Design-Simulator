import { useStore } from '../store/useStore.js'
import { COMPONENT_CONFIGS } from '../utils/constants.js'

export default function ConfigPanel() {
  const selectedNodeId = useStore((s) => s.selectedNodeId)
  const nodes = useStore((s) => s.nodes)
  const nodeResults = useStore((s) => s.nodeResults)
  const suggestions = useStore((s) => s.suggestions)
  const updateNodeConfig = useStore((s) => s.updateNodeConfig)
  const selectNode = useStore((s) => s.selectNode)

  const node = nodes.find((n) => n.id === selectedNodeId)
  if (!node) return <DefaultPanel suggestions={suggestions} />

  const cfg = COMPONENT_CONFIGS[node.data.type]
  const result = nodeResults[node.id] || {}
  const config = { ...cfg.defaults, ...(node.data.config || {}) }

  const update = (key, val) => updateNodeConfig(node.id, { [key]: val })

  return (
    <div style={{ width: 240, background: '#13151f', borderLeft: '1px solid #2a2d3a', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid #2a2d3a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="flex items-center gap-2">
          <span style={{ fontSize: 18 }}>{cfg.icon}</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#e5e7eb' }}>{cfg.label}</div>
            <div style={{ fontSize: 10, color: '#4b5563' }}>{node.id}</div>
          </div>
        </div>
        <button onClick={() => selectNode(null)} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 16 }}>×</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
        {/* Live stats */}
        {Object.keys(result).length > 0 && (
          <Section title="Live Stats">
            <StatRow label="Load"      value={`${result.load} rps`} />
            <StatRow label="Utilization" value={`${Math.round(result.util * 100)}%`} color={result.util > 0.9 ? '#ef4444' : result.util > 0.7 ? '#f59e0b' : '#22c55e'} />
            <StatRow label="Latency"   value={`${result.latency}ms`} />
            <StatRow label="Queue"     value={result.queueDepth > 0 ? `${result.queueDepth} pending` : 'clear'} />
          </Section>
        )}

        {/* Config fields */}
        <Section title="Configuration">
          <ConfigField label="Capacity (rps)" type="number" value={config.capacity} onChange={(v) => update('capacity', +v)} min={1} />
          <ConfigField label="Latency (ms)" type="number" value={config.latency} onChange={(v) => update('latency', +v)} min={0} />
          <ConfigField label="Replicas" type="number" value={config.replicas} onChange={(v) => update('replicas', +v)} min={1} max={32} />
          {(node.data.type === 'cache' || node.data.type === 'cdn') && (
            <div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 4 }}>Hit Rate: {Math.round(config.hitRate * 100)}%</div>
              <input
                type="range" min={0} max={100} step={5}
                value={Math.round(config.hitRate * 100)}
                onChange={(e) => update('hitRate', +e.target.value / 100)}
                style={{ width: '100%', accentColor: '#22c55e' }}
              />
            </div>
          )}
        </Section>

        {/* Description */}
        <Section title="About">
          <p style={{ fontSize: 11, color: '#6b7280', lineHeight: 1.5, margin: 0 }}>{cfg.description}</p>
        </Section>
      </div>
    </div>
  )
}

function DefaultPanel({ suggestions }) {
  return (
    <div style={{ width: 240, background: '#13151f', borderLeft: '1px solid #2a2d3a', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '12px 14px', borderBottom: '1px solid #2a2d3a' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#e5e7eb' }}>Insights</div>
      </div>
      <div style={{ flex: 1, padding: 14, overflowY: 'auto' }}>
        {suggestions.length > 0 ? (
          <div className="space-y-3">
            <div style={{ fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Bottleneck Alerts</div>
            {suggestions.map((s) => (
              <div key={s.id} style={{ background: '#2d1515', border: '1px solid #7f2020', borderRadius: 8, padding: '10px 12px' }}>
                <p style={{ fontSize: 11, color: '#fca5a5', margin: 0, lineHeight: 1.5 }}>{s.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', paddingTop: 40 }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>👆</div>
            <div style={{ fontSize: 12, color: '#4b5563' }}>Click a node to configure it</div>
            <div style={{ fontSize: 11, color: '#374151', marginTop: 4 }}>Bottleneck alerts appear here</div>
          </div>
        )}
      </div>
    </div>
  )
}

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 16 }}>
    <div style={{ fontSize: 10, fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{title}</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
  </div>
)

const StatRow = ({ label, value, color }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
    <span style={{ color: '#6b7280' }}>{label}</span>
    <span style={{ fontWeight: 500, color: color || '#e5e7eb' }}>{value}</span>
  </div>
)

const ConfigField = ({ label, type, value, onChange, min, max }) => (
  <div>
    <label style={{ fontSize: 11, color: '#9ca3af', display: 'block', marginBottom: 3 }}>{label}</label>
    <input
      type={type}
      value={value}
      min={min}
      max={max}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: '100%', padding: '5px 8px', fontSize: 12,
        background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: 6,
        color: '#e5e7eb', outline: 'none',
      }}
    />
  </div>
)
