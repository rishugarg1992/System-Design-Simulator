import { useEffect, useRef, useCallback } from 'react'

/**
 * useWebSocket — connects to the simulation server for multi-user sync.
 * Falls back gracefully if the server is unavailable (client-only mode).
 */
export function useWebSocket({ onMessage, enabled = true }) {
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)
  const mountedRef = useRef(true)

  const connect = useCallback(() => {
    if (!enabled || !mountedRef.current) return

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const url = `${protocol}//${window.location.host}/ws`

    try {
      const ws = new WebSocket(url)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('[WS] Connected to simulation server')
        if (reconnectTimer.current) {
          clearTimeout(reconnectTimer.current)
          reconnectTimer.current = null
        }
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          onMessage?.(data)
        } catch (e) {
          console.warn('[WS] Failed to parse message', e)
        }
      }

      ws.onerror = () => {
        // Server not running — silent fallback to client-only mode
      }

      ws.onclose = () => {
        if (!mountedRef.current) return
        // Reconnect after 3s
        reconnectTimer.current = setTimeout(connect, 3000)
      }
    } catch (e) {
      // WebSocket not available — client-only mode
    }
  }, [enabled, onMessage])

  useEffect(() => {
    mountedRef.current = true
    connect()
    return () => {
      mountedRef.current = false
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      if (wsRef.current) {
        wsRef.current.onclose = null
        wsRef.current.close()
      }
    }
  }, [connect])

  const send = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  return { send }
}
