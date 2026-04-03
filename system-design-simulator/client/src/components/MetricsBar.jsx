import { useStore } from '../store/useStore.js'
import { UTIL_COLOR } from '../utils/constants.js'

const CHART_H = 60
const CHART_W = 300

function Sparkline({ data, key_, color, max }) {
  if (!data.length) return null
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1 || 1)) * CHART_W
    const y = CHART_H - (d[key_] / (max || 1)) * CHART_H
    return `${x},${Math.max(2, y)}`
  }).join(' ')

  return (
    <svg width={CHART_W} height={CHART_H} style={{ overflow: 'visible' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
      {data.length > 1 && (
        <polyline
          points={`0,${CHART_H} ${pts} ${CHART_W},${CHART_H}`}
          fill={color}
          fillOpacity="0.08"
          stroke="none"
        />
      )}
    </svg>
  )
}

export default function MetricsBar() {
  const history = useStore((s) => s.history)
  const simRunning = useStore((s) => s.simRunning)
  const metrics = useStore((s) => s.metrics)
  const bottlenecks = useStore((s) => s.bottlenecks)
  const nodes = useStore((s) => s.nodes)

  if (!simRunning && !history.length) return null

  const maxLatency = Math.max(...history.map((h) => h.avgLatency), 100)
  const maxThroughput = Math.max(...history.map((h) => h.throughput), 100)

  return (
    <div
      style={{
        height: 100,
        background: '#13151f',
        borderTop: '1px solid #2a2d3a',
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        padding: '0 16px',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <ChartSection title="Latency (ms)" color="#4f8ef7">
        <Sparkline data={history} key_="avgLatency" color="#4f8ef7" max={maxLatency} />
      </ChartSection>

      <Divider />

      <ChartSection title="Throughput (rps)" color="#22c55e">
        <Sparkline data={history} key_="throughput" color="#22c55e" max={maxThroughput} />
      </ChartSection>

      <Divider />

      <ChartSection title="Error Rate (%)" color="#ef4444">
        <Sparkline data={history} key_="errorRate" color="#ef4444" max={100} />
      </ChartSection>

      <Divider />

      {/* Bottleneck list */}
      <div style={{ flex: 1, paddingLeft: 20 }}>
        <div style={{ fontSize: 10, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Bottlenecks</div>
        {bottlenecks.length === 0 ? (
          <div style={{ fontSize: 12, color: '#374151' }}>✓ System healthy</div>
        ) : (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {bottlenecks.map((id) => {
              const node = nodes.find((n) => n.id === id)
              return node ? (
                <span key={id} style={{ fontSize: 11, background: '#2d1515', border: '1px solid #7f2020', borderRadius: 4, padding: '2px 8px', color: '#fca5a5' }}>
                  🔴 {id}
                </span>
              ) : null
            })}
          </div>
        )}
      </div>
    </div>
  )
}

const ChartSection = ({ title, color, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', paddingRight: 20 }}>
    <div style={{ fontSize: 10, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{title}</div>
    {children}
  </div>
)

const Divider = () => <div style={{ width: 1, height: 60, background: '#2a2d3a', marginRight: 20 }} />
