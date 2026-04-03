import { useCallback, useRef } from 'react'
import { COMPONENT_CONFIGS, SCENARIOS } from '../utils/constants.js'
import { useStore } from '../store/useStore.js'

const CATEGORIES = [
  { id: 'ingress',   label: 'Ingress' },
  { id: 'network',   label: 'Network' },
  { id: 'compute',   label: 'Compute' },
  { id: 'messaging', label: 'Messaging' },
  { id: 'storage',   label: 'Storage' },
]

function ComponentCard({ type, cfg, onDragStart }) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, type)}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 cursor-grab active:cursor-grabbing transition-colors duration-100"
      style={{ background: '#1a1d27', border: '1px solid #2a2d3a' }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = cfg.color.border}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = '#2a2d3a'}
    >
      <span
        className="flex items-center justify-center rounded-md flex-shrink-0"
        style={{ width: 28, height: 28, background: cfg.color.bg, fontSize: 14 }}
      >
        {cfg.icon}
      </span>
      <div>
        <div style={{ fontSize: 12, fontWeight: 500, color: '#e5e7eb' }}>{cfg.label}</div>
        <div style={{ fontSize: 10, color: '#6b7280', lineHeight: 1.3 }}>{cfg.description.split('—')[0].trim()}</div>
      </div>
    </div>
  )
}

function ScenarioCard({ scenario, onLoad }) {
  return (
    <div
      className="rounded-lg p-3 cursor-pointer transition-colors"
      style={{ background: '#1a1d27', border: '1px solid #2a2d3a' }}
      onClick={() => onLoad(scenario.id)}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = '#4f8ef7'}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = '#2a2d3a'}
    >
      <div className="flex items-center gap-2 mb-1">
        <span style={{ fontSize: 16 }}>{scenario.icon}</span>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#e5e7eb' }}>{scenario.name}</span>
      </div>
      <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>{scenario.description}</p>
    </div>
  )
}

export default function Sidebar() {
  const activePanel = useStore((s) => s.activePanel)
  const setActivePanel = useStore((s) => s.setActivePanel)
  const loadScenario = useStore((s) => s.loadScenario)
  const clearCanvas = useStore((s) => s.clearCanvas)
  const exportJSON = useStore((s) => s.exportJSON)
  const importJSON = useStore((s) => s.importJSON)
  const fileRef = useRef()

  const onDragStart = useCallback((e, type) => {
    e.dataTransfer.setData('application/reactflow-type', type)
    e.dataTransfer.effectAllowed = 'move'
  }, [])

  return (
    <aside
      style={{
        width: 220,
        background: '#13151f',
        borderRight: '1px solid #2a2d3a',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid #2a2d3a' }}>
        <span style={{ fontSize: 20 }}>🏗️</span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e5e7eb' }}>SysDesign</div>
          <div style={{ fontSize: 10, color: '#4b5563' }}>Simulator</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex" style={{ borderBottom: '1px solid #2a2d3a' }}>
        {['components', 'scenarios'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActivePanel(tab)}
            style={{
              flex: 1, padding: '8px 4px', fontSize: 11, fontWeight: 500,
              background: 'none', border: 'none', cursor: 'pointer',
              color: activePanel === tab ? '#4f8ef7' : '#6b7280',
              borderBottom: activePanel === tab ? '2px solid #4f8ef7' : '2px solid transparent',
              textTransform: 'capitalize', transition: 'color 0.15s',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
        {activePanel === 'components' && (
          <div className="space-y-3">
            {CATEGORIES.map((cat) => {
              const comps = Object.entries(COMPONENT_CONFIGS).filter(([, c]) => c.category === cat.id)
              if (!comps.length) return null
              return (
                <div key={cat.id}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                    {cat.label}
                  </div>
                  <div className="space-y-1.5">
                    {comps.map(([type, cfg]) => (
                      <ComponentCard key={type} type={type} cfg={cfg} onDragStart={onDragStart} />
                    ))}
                  </div>
                </div>
              )
            })}
            <div style={{ fontSize: 10, color: '#4b5563', textAlign: 'center', paddingTop: 8 }}>
              Drag components onto the canvas
            </div>
          </div>
        )}

        {activePanel === 'scenarios' && (
          <div className="space-y-2">
            <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 8 }}>
              Load a pre-built architecture template to get started quickly.
            </div>
            {SCENARIOS.map((s) => (
              <ScenarioCard key={s.id} scenario={s} onLoad={loadScenario} />
            ))}
          </div>
        )}
      </div>

      {/* Bottom actions */}
      <div style={{ padding: '10px', borderTop: '1px solid #2a2d3a', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="flex gap-2">
          <ActionBtn onClick={exportJSON} label="Export" />
          <ActionBtn onClick={() => fileRef.current.click()} label="Import" />
          <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={(e) => e.target.files[0] && importJSON(e.target.files[0])} />
        </div>
        <ActionBtn onClick={clearCanvas} label="🗑 Clear canvas" danger />
      </div>
    </aside>
  )
}

const ActionBtn = ({ onClick, label, danger }) => (
  <button
    onClick={onClick}
    style={{
      flex: 1, padding: '6px 8px', fontSize: 11, fontWeight: 500,
      background: danger ? '#2d1515' : '#1a1d27',
      border: `1px solid ${danger ? '#7f2020' : '#2a2d3a'}`,
      color: danger ? '#fca5a5' : '#9ca3af',
      borderRadius: 6, cursor: 'pointer', transition: 'all 0.15s',
    }}
    onMouseEnter={(e) => e.currentTarget.style.background = danger ? '#3d2020' : '#252836'}
    onMouseLeave={(e) => e.currentTarget.style.background = danger ? '#2d1515' : '#1a1d27'}
  >
    {label}
  </button>
)
