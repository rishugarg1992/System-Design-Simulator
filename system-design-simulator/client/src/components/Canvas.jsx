import { useCallback, useRef } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from 'reactflow'
import 'reactflow/dist/style.css'
import SystemNode from './SystemNode.jsx'
import { useStore } from '../store/useStore.js'

const nodeTypes = { systemNode: SystemNode }

export default function Canvas() {
  const nodes = useStore((s) => s.nodes)
  const edges = useStore((s) => s.edges)
  const onNodesChange = useStore((s) => s.onNodesChange)
  const onEdgesChange = useStore((s) => s.onEdgesChange)
  const onConnect = useStore((s) => s.onConnect)
  const addNode = useStore((s) => s.addNode)
  const selectNode = useStore((s) => s.selectNode)

  const reactFlowWrapper = useRef(null)
  const [reactFlowInstance, setReactFlowInstance] = useState(null)

  const onDragOver = useCallback((e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      const type = e.dataTransfer.getData('application/reactflow-type')
      if (!type || !reactFlowInstance) return

      const position = reactFlowInstance.screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      })
      addNode(type, position)
    },
    [reactFlowInstance, addNode]
  )

  const onNodeClick = useCallback((_, node) => {
    selectNode(node.id)
  }, [selectNode])

  const onPaneClick = useCallback(() => {
    selectNode(null)
  }, [selectNode])

  return (
    <div ref={reactFlowWrapper} style={{ flex: 1, position: 'relative' }}>
      {nodes.length === 0 && <EmptyState />}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        deleteKeyCode="Delete"
        defaultEdgeOptions={{
          style: { stroke: '#3a3d4a', strokeWidth: 1.5 },
          animated: false,
        }}
        connectionLineStyle={{ stroke: '#4f8ef7', strokeWidth: 1.5 }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#1e2130" />
        <Controls style={{ bottom: 16, left: 16 }} />
        <MiniMap
          style={{ bottom: 16, right: 16, background: '#1a1d27' }}
          nodeColor={(n) => {
            const cfg = COMPONENT_CONFIGS[n.data?.type]
            return cfg?.color.badge || '#4f8ef7'
          }}
          maskColor="rgba(13,15,23,0.7)"
        />
      </ReactFlow>
    </div>
  )
}

// need useState import at the top
import { useState } from 'react'
import { COMPONENT_CONFIGS } from '../utils/constants.js'

function EmptyState() {
  return (
    <div style={{
      position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 10,
    }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🏗️</div>
      <div style={{ fontSize: 18, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Start building your architecture</div>
      <div style={{ fontSize: 13, color: '#1f2937', textAlign: 'center', maxWidth: 280, lineHeight: 1.6 }}>
        Drag components from the left panel, or load a scenario template to get started
      </div>
    </div>
  )
}
