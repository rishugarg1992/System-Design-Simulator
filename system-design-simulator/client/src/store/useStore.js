import { create } from 'zustand'
import { addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow'
import { SCENARIOS } from '../utils/constants.js'
import { runSimulationTick, getBottleneckSuggestion } from '../utils/simulation.js'

let nodeCounter = 0
const genId = (type) => `${type}-${++nodeCounter}-${Date.now().toString(36)}`

export const useStore = create((set, get) => ({
  // Canvas state
  nodes: [],
  edges: [],
  selectedNodeId: null,

  // Simulation state
  simRunning: false,
  rps: 200,
  tick: 0,
  nodeResults: {},
  metrics: { avgLatency: 0, throughput: 0, errorRate: 0, rps: 0 },
  bottlenecks: [],
  suggestions: [],
  history: [],           // latency/throughput time series (last 60 ticks)

  // UI
  activePanel: 'components',  // 'components' | 'scenarios' | 'config'
  ws: null,

  // ─── Canvas actions ──────────────────────────────────────────────────
  onNodesChange: (changes) =>
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) })),

  onEdgesChange: (changes) =>
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),

  onConnect: (connection) =>
    set((s) => ({ edges: addEdge({ ...connection, animated: s.simRunning }, s.edges) })),

  addNode: (type, position) => {
    const id = genId(type)
    const newNode = {
      id,
      type: 'systemNode',
      position,
      data: { type, config: {}, label: null },
    }
    set((s) => ({ nodes: [...s.nodes, newNode] }))
    return id
  },

  deleteSelected: () => {
    const { selectedNodeId, nodes, edges } = get()
    if (!selectedNodeId) return
    set({
      nodes: nodes.filter((n) => n.id !== selectedNodeId),
      edges: edges.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId),
      selectedNodeId: null,
    })
  },

  selectNode: (id) => set({ selectedNodeId: id, activePanel: id ? 'config' : 'components' }),

  updateNodeConfig: (id, config) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, config: { ...n.data.config, ...config } } } : n
      ),
    })),

  clearCanvas: () =>
    set({ nodes: [], edges: [], selectedNodeId: null, nodeResults: {}, metrics: { avgLatency: 0, throughput: 0, errorRate: 0, rps: 0 }, bottlenecks: [], suggestions: [], history: [] }),

  loadScenario: (scenarioId) => {
    const scenario = SCENARIOS.find((s) => s.id === scenarioId)
    if (!scenario) return
    set({
      nodes: scenario.nodes.map((n) => ({ ...n, type: 'systemNode', data: { ...n.data, config: {} } })),
      edges: scenario.edges,
      selectedNodeId: null,
      nodeResults: {},
      metrics: { avgLatency: 0, throughput: 0, errorRate: 0, rps: 0 },
      bottlenecks: [],
      suggestions: [],
      history: [],
    })
  },

  exportJSON: () => {
    const { nodes, edges } = get()
    const data = JSON.stringify({ nodes, edges }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'architecture.json'
    a.click()
    URL.revokeObjectURL(url)
  },

  importJSON: (file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const { nodes, edges } = JSON.parse(e.target.result)
        set({ nodes, edges, selectedNodeId: null, nodeResults: {}, history: [] })
      } catch {
        alert('Invalid architecture file.')
      }
    }
    reader.readAsText(file)
  },

  // ─── Simulation ──────────────────────────────────────────────────────
  setRps: (rps) => set({ rps }),

  startSimulation: () => {
    const { nodes, edges, rps } = get()
    if (nodes.length < 2) return

    set({ simRunning: true, tick: 0, history: [] })

    const interval = setInterval(() => {
      const state = get()
      if (!state.simRunning) { clearInterval(interval); return }

      const nextTick = state.tick + 1
      const { nodeResults, metrics, bottlenecks } = runSimulationTick({
        nodes: state.nodes,
        edges: state.edges,
        rps: state.rps,
        tick: nextTick,
      })

      const suggestions = bottlenecks
        .map((id) => {
          const node = state.nodes.find((n) => n.id === id)
          return node ? { id, type: node.data.type, message: getBottleneckSuggestion(node.data.type) } : null
        })
        .filter(Boolean)

      const historyPoint = { tick: nextTick, ...metrics }
      const history = [...state.history.slice(-59), historyPoint]

      set({ nodeResults, metrics, bottlenecks, suggestions, tick: nextTick, history })
    }, 300)

    // Store cleanup ref
    set({ _simInterval: interval })
  },

  stopSimulation: () => {
    const { _simInterval } = get()
    if (_simInterval) clearInterval(_simInterval)
    set({ simRunning: false, nodeResults: {}, bottlenecks: [], suggestions: [], metrics: { avgLatency: 0, throughput: 0, errorRate: 0, rps: 0 } })
  },

  toggleSimulation: () => {
    const { simRunning } = get()
    simRunning ? get().stopSimulation() : get().startSimulation()
  },

  setActivePanel: (panel) => set({ activePanel: panel }),
}))
