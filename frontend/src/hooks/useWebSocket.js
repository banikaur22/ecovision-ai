import { useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '@/store/authStore'

export function useWebSocket({ url, onMessage, onOpen, onClose, onError }) {
  const wsRef    = useRef(null)
  const timerRef = useRef(null)
  const retries  = useRef(0)
  const { token } = useAuthStore()

  const connect = useCallback(() => {
    if (!token || retries.current > 3) return  // stop after 3 failed attempts
    try {
      const ws = new WebSocket(`${url}?token=${encodeURIComponent(token)}`)
      wsRef.current = ws

      ws.onopen = () => {
        retries.current = 0
        onOpen?.()
        if (timerRef.current) clearTimeout(timerRef.current)
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          onMessage?.(data)
        } catch {}
      }

      ws.onclose = () => {
        onClose?.()
        retries.current += 1
        // Exponential backoff: 5s, 10s, 20s
        const delay = Math.min(5000 * Math.pow(2, retries.current - 1), 30000)
        timerRef.current = setTimeout(connect, delay)
      }

      ws.onerror = () => {
        // Silently fail — backend may not be running
        ws.close()
      }
    } catch {
      // WebSocket not available or URL invalid
    }
  }, [url, token])

  useEffect(() => {
    connect()
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      wsRef.current?.close()
    }
  }, [connect])

  const send = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  return { send }
}
