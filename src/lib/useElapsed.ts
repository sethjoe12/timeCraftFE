import { useState, useEffect } from 'react'

function computeElapsed(startTime: string | null): string {
  if (!startTime) return '00:00:00'
  const diff = Math.floor((Date.now() - new Date(startTime).getTime()) / 1000)
  const h = Math.floor(diff / 3600)
  const m = Math.floor((diff % 3600) / 60)
  const s = diff % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function useElapsed(startTime: string | null): string {
  const [elapsed, setElapsed] = useState(() => computeElapsed(startTime))

  useEffect(() => {
    if (!startTime) {
      return
    }

    const tick = () => {
      setElapsed(computeElapsed(startTime))
    }

    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [startTime])

  return elapsed
}

export function formatSeconds(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}
