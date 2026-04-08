import { useState, useEffect, useRef, useCallback } from 'react'

const IDLE_THRESHOLD_MS = 10 * 60 * 1000 // 10 minutes

export function useIdleDetection(enabled: boolean) {
  const [isIdle, setIsIdle] = useState(false)
  const [idleSince, setIdleSince] = useState<Date | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const startTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setIsIdle(true)
      setIdleSince(new Date())
    }, IDLE_THRESHOLD_MS)
  }, [])

  const onActivity = useCallback(() => {
    setIsIdle(false)
    setIdleSince(null)
    startTimer()
  }, [startTimer])

  useEffect(() => {
    if (!enabled) {
      if (timerRef.current) clearTimeout(timerRef.current)
      return
    }

    // Start the idle countdown immediately on mount / enable
    startTimer()

    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll']
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))

    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity))
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [enabled, onActivity, startTimer])

  return { isIdle, idleSince }
}
