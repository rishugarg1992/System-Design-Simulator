# 🏗️ System Design Simulator

> **Drag, connect, and stress-test distributed architectures in real time.**

An interactive web app for engineers to simulate scaling systems — perfect for interview prep, architecture exploration, and understanding bottlenecks under load.

![System Design Simulator](https://img.shields.io/badge/React-18-blue?logo=react) ![Node.js](https://img.shields.io/badge/Node.js-20-green?logo=node.js) ![WebSocket](https://img.shields.io/badge/WebSocket-realtime-orange) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

- **Drag-and-drop canvas** — build architectures visually with ReactFlow
- **Live traffic simulation** — inject up to 2,000 rps and watch load propagate
- **Bottleneck detection** — nodes pulse red and surface fix suggestions automatically
- **Real-time metrics** — latency, throughput, and error rate sparklines update every 300ms
- **Node configuration** — tune capacity, replicas, cache hit-rate per component
- **Scenario templates** — load pre-built architectures (basic web app, cached API, event-driven)
- **Export / Import** — save and share architectures as JSON
- **WebSocket server** — optional Node.js backend for multi-user sessions
- **Client-only mode** — works fully offline with no server required

## 🧩 Component Library

| Component | Description | Key Config |
|---|---|---|
| 👤 **Client** | End-user or external service | — |
| ⚖️ **Load Balancer** | Distributes traffic upstream | capacity, replicas |
| ⚡ **Cache** | Redis/Memcached in-memory store | hit rate, capacity |
| 📬 **Message Queue** | Kafka/RabbitMQ async buffer | capacity |
| ⚙️ **Service** | Application microservice | capacity, replicas, latency |
| 🗄️ **Database** | Persistent data store | capacity, replicas |
| 🌐 **CDN** | Edge content delivery | hit rate |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### Install & run (both client + server)

```bash
git clone https://github.com/YOUR_USERNAME/system-design-simulator.git
cd system-design-simulator
npm install
npm run dev
```

Then open **http://localhost:3000**

The WebSocket server runs on **http://localhost:4000** — the client works without it too.

### Client only (no server)

```bash
cd client
npm install
npm run dev
```

## 🗂️ Project Structure

```
system-design-simulator/
├── client/                    # React frontend (Vite + ReactFlow + Zustand)
│   └── src/
│       ├── components/
│       │   ├── Canvas.jsx     # ReactFlow drag-drop canvas
│       │   ├── SystemNode.jsx # Custom node with live stats
│       │   ├── Sidebar.jsx    # Component palette + scenarios
│       │   ├── Toolbar.jsx    # Sim controls + live metrics
│       │   ├── ConfigPanel.jsx# Node config + bottleneck alerts
│       │   └── MetricsBar.jsx # Sparkline charts
│       ├── store/
│       │   └── useStore.js    # Zustand global state
│       ├── utils/
│       │   ├── constants.js   # Component configs + scenario templates
│       │   └── simulation.js  # Client-side simulation engine
│       └── hooks/
│           └── useWebSocket.js# WS connection with auto-reconnect
│
└── server/                    # Node.js WebSocket server
    └── src/
        ├── index.js           # Express + WS server
        └── simulation.js      # Server-side simulation engine (EventEmitter)
```

## 🧠 How the Simulation Works

Traffic originates from **Client** nodes and propagates downstream through the edge graph using a BFS traversal. Each component applies:

1. **Hit-rate reduction** (caches/CDNs absorb a percentage of requests)
2. **Capacity check** — utilization = `load / (capacity × replicas)`
3. **Latency model** — `baseLatency × (1 + util³ × 8)` (exponential under load)
4. **Error rate** — spikes sharply above 90% utilization
5. **Queue depth** — estimated backlog when util > 85%

Bottlenecks are flagged at **88% utilization** with component-specific fix suggestions.

## 📐 Architecture Diagram

```
Client → Load Balancer → Cache (80% hit) → Database
                       ↘ Service ──────────↗
```

## 🎓 Great For

- **System design interviews** — practice architecting Twitter, Uber, YouTube at scale
- **Capacity planning** — understand how replicas and caching affect breaking points
- **Teaching** — visualize how queues decouple producers and consumers
- **Portfolio** — demonstrates React, WebSocket, and distributed systems knowledge

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, ReactFlow, Zustand, Tailwind CSS, Vite |
| Backend | Node.js, Express, ws (WebSocket) |
| Build | Vite, npm workspaces |

## 🤝 Contributing

Pull requests welcome! Ideas for contribution:

- [ ] Interview mode (scenario prompts + architecture grading)
- [ ] More component types (API Gateway, Search, Object Storage)
- [ ] Latency heatmap overlay
- [ ] Shareable architecture URLs
- [ ] Export to draw.io / Mermaid
- [ ] Dark/light theme toggle

## 📄 License

MIT © 2024
