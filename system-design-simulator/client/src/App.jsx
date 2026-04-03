import Sidebar from './components/Sidebar.jsx'
import Toolbar from './components/Toolbar.jsx'
import Canvas from './components/Canvas.jsx'
import ConfigPanel from './components/ConfigPanel.jsx'
import MetricsBar from './components/MetricsBar.jsx'

export default function App() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <Toolbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <Canvas />
        <ConfigPanel />
      </div>
      <MetricsBar />
    </div>
  )
}
