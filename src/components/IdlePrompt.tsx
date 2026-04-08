import { Clock, Trash2, Check } from 'lucide-react'

interface IdlePromptProps {
  idleSince: Date
  onKeep: () => void
  onDiscard: () => void
}

function formatIdleDuration(since: Date): string {
  const secs = Math.floor((Date.now() - since.getTime()) / 1000)
  const m = Math.floor(secs / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}h ${m % 60}m`
  return `${m}m`
}

export default function IdlePrompt({ idleSince, onKeep, onDiscard }: IdlePromptProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <Clock className="w-7 h-7 text-amber-400" />
        </div>

        <h2 className="text-lg font-bold text-gray-800 mb-1">You've been idle</h2>
        <p className="text-sm text-gray-500 mb-6">
          No activity detected for{' '}
          <span className="font-semibold text-gray-700">{formatIdleDuration(idleSince)}</span>.
          What should we do with that time?
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={onKeep}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-white text-sm font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#4fc3d4' }}
          >
            <Check className="w-4 h-4" />
            Keep — I was working
          </button>
          <button
            onClick={onDiscard}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Discard idle time & stop timer
          </button>
        </div>
      </div>
    </div>
  )
}
