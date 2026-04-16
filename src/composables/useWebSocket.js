import { ref, onMounted, onUnmounted } from 'vue'

const WS_URL = (import.meta.env.VITE_WS_URL || 'ws://localhost:5000')

export function useWebSocket(onMessage) {
  const connected = ref(false)
  let ws = null
  let reconnectTimer = null

  const connect = () => {
    try {
      ws = new WebSocket(WS_URL)

      ws.onopen = () => {
        connected.value = true
        console.log('[WS] connected')
      }

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data)
          onMessage?.(data)
        } catch {}
      }

      ws.onclose = () => {
        connected.value = false
        reconnectTimer = setTimeout(connect, 3000)
      }

      ws.onerror = () => {
        ws?.close()
      }
    } catch {}
  }

  onMounted(connect)

  onUnmounted(() => {
    clearTimeout(reconnectTimer)
    ws?.close()
  })

  return { connected }
}
