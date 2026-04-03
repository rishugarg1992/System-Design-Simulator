import { memo, useCallback } from 'react'
import { Handle, Position } from 'reactflow'
import { COMPONENT_CONFIGS, UTIL_COLOR } from '../utils/constants.js'
import { useStore } from '../store/useStore.js'
import clsx from 'clsx'

const UtilBar = ({ util }) => {
  const pct = Math.round(util * 100)
  const color = UTIL_COLOR(util)
  return (
    <div className="mt-2 w-full">
      <div className="flex justify-between mb-0.5">
        <span style={{ fontSize: 9, color: '#6b7280' }}>UTIL</span>
        <span style={{ fontSize: 9, color }}>{pct}%</span>
      </div>
      <div style={{ height: 3, background: '#2a2d3a', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2, transition: 'width 0.4s, background 0.4s' }} />
      </div>
    </div>
  )
}

function SystemNode({ id, data, selected }) {
  const { type, config } = data
  const cfg = COMPONENT_CONFIGS[type]
  const nodeResults = useStore((s) => s.nodeResults)
  const simRunning = useStore((s) => s.simRunning)
  const selectNode = useStore((s) => s.selectNode)

  const result = nodeResults[id] || {}
  const { util = 0, load = 0, queueDepth = 0, latency = 0, isBottleneck = false } = result

  const onClick = useCallback(() => selectNode(id), [id, selectNode])

  const replicas = config?.replicas || 1

  return (
    <div
      onClick={onClick}
      className={clsx(
        'relative rounded-xl cursor-pointer select-none transition-all duration-150',
        isBottleneck && simRunning && 'bottleneck-node',
        selected && !isBottleneck && 'ring-2 ring-blue-400'
      )}
      style={{
        background: cfg.color.bg,
        border: `1px solid ${selected ? '#4f8ef7' : cfg.color.border}`,
        padding: '10px 14px',
        minWidth: 120,
        minHeight: 72,
      }}
    >
      {/* Handles */}
      <Handle type="target" position={Position.Left} style={{ left: -6 }} />
      <Handle type="source" position={Position.Right} style={{ right: -6 }} />

      {/* Header */}
      <div className="flex items-center gap-2">
        <span style={{ fontSize: 18 }}>{cfg.icon}</span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: cfg.color.text }}>
            {data.label || cfg.label}
          </div>
          {replicas > 1 && (
            <div style={{ fontSize: 10, color: cfg.color.text, opacity: 0.7 }}>
              ×{replicas} replicas
            </div>
          )}
        </div>
      </div>

      {/* Live stats */}
      {simRunning && (
        <div className="mt-2 space-y-0.5">
          <div className="flex gap-2">
            <Stat label="rps" value={load} />
            <Stat label="ms"  value={latency} color={latency > 500 ? '#ef4444' : undefined} />
            {queueDepth > 0 && <Stat label="q" value={queueDepth} color="#f59e0b" />}
          </div>
          <UtilBar util={util} />
        </div>
      )}

      {/* Bottleneck badge */}
      {isBottleneck && simRunning && (
        <div
          className="absolute -top-2 -right-2 text-white rounded-full px-1.5 py-0.5"
          style={{ fontSize: 9, background: '#ef4444', fontWeight: 700, letterSpacing: '0.04em' }}
        >
          HOT
        </div>
      )}
    </div>
  )
}

const Stat = ({ label, value, color }) => (
  <div style={{ textAlign: 'center' }}>
    <div style={{ fontSize: 11, fontWeight: 600, color: color || '#e5e7eb' }}>{value}</div>
    <div style={{ fontSize: 9, color: '#6b7280' }}>{label}</div>
  </div>
)

export default memo(SystemNode)
