import { useStore } from '../store/useStore.js'

export default function Toolbar() {
  const simRunning = useStore((s) => s.simRunning)
  const rps = useStore((s) => s.rps)
  const metrics = useStore((s) => s.metrics)
  const nodes = useStore((s) => s.nodes)
  const toggleSimulation = useStore((s) => s.toggleSimulation)
  const setRps = useStore((s) => s.setRps)
  const deleteSelected = useStore((s) => s.deleteSelected)
  const selectedNodeId = useStore((s) => s.selectedNodeId)

  const canSim = nodes.length >= 2

  return (
    <div
      style={{
        height: 52,
        background: '#13151f',
        borderBottom: '1px solid #2a2d3a',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '0 16px',
        flexShrink: 0,
      }}
    >
      {/* Simulate button */}
      <button
        onClick={toggleSimulation}
        disabled={!canSim}
        style={{
          padding: '6px 16px',
          borderRadius: 20,
          border: 'none',
          fontWeight: 600,
          fontSize: 13,
          cursor: canSim ? 'pointer' : 'not-allowed',
          background: simRunning ? '#7f1d1d' : '#1d4ed8',
          color: simRunning ? '#fca5a5' : '#bfdbfe',
          opacity: canSim ? 1 : 0.4,
          transition: 'all 0.2s',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {simRunning ? (
          <><span>⏹</span> Stop</>
        ) : (
          <><span>▶</span> Simulate</>
        )}
      </button>

      {/* RPS Slider */}
      <div className="flex items-center gap-2" style={{ fontSize: 12, color: '#9ca3af' }}>
        <span>Traffic</span>
        <input
          type="range"
          min={10}
          max={2000}
          step={10}
          value={rps}
          onChange={(e) => setRps(+e.target.value)}
          style={{ width: 120, accentColor: '#4f8ef7' }}
        />
        <span style={{ minWidth: 64, fontWeight: 500, color: '#e5e7eb' }}>{rps.toLocaleString()} rps</span>
      </div>

      <div style={{ height: 24, width: 1, background: '#2a2d3a' }} />

      {/* Live metrics */}
      {simRunning && (
        <>
          <MetricChip label="Latency" value={`${metrics.avgLatency}ms`} warn={metrics.avgLatency > 300} danger={metrics.avgLatency > 700} />
          <MetricChip label="Throughput" value={`${metrics.throughput?.toLocaleString()} rps`} />
          <MetricChip label="Errors" value={`${metrics.errorRate}%`} warn={metrics.errorRate > 3} danger={metrics.errorRate > 10} />
        </>
      )}

      <div style={{ flex: 1 }} />

      {/* Delete selected */}
      {selectedNodeId && (
        <button
          onClick={deleteSelected}
          style={{
            padding: '5px 12px', borderRadius: 6, border: '1px solid #7f2020',
            background: '#2d1515', color: '#fca5a5', fontSize: 12, cursor: 'pointer',
          }}
        >
          🗑 Delete node
        </button>
      )}

      {/* Status indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6b7280' }}>
        <span
          style={{
            width: 7, height: 7, borderRadius: '50%',
            background: simRunning ? '#22c55e' : '#374151',
            boxShadow: simRunning ? '0 0 6px #22c55e' : 'none',
            transition: 'all 0.3s',
          }}
        />
        {simRunning ? 'Simulating' : nodes.length < 2 ? 'Add 2+ nodes' : 'Ready'}
      </div>
    </div>
  )
}

function MetricChip({ label, value, warn, danger }) {
  const color = danger ? '#ef4444' : warn ? '#f59e0b' : '#22c55e'
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <span style={{ fontSize: 15, fontWeight: 600, color, lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: 10, color: '#4b5563' }}>{label}</span>
    </div>
  )
}
