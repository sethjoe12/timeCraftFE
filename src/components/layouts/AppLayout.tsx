import Sidebar from './Sidebar'
import TopBar from './TopBar'
import IdlePrompt from '@/components/IdlePrompt'
import { useIdleDetection } from '@/lib/useIdleDetection'
import { useActiveEntry, useStopTimer } from '@/lib/api/hooks/timer.hooks'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: activeEntry } = useActiveEntry()
  const { mutate: stopTimer } = useStopTimer()
  const isRunning = !!activeEntry

  const { isIdle, idleSince } = useIdleDetection(isRunning)

  const handleKeep = () => {
    // User was working — just dismiss by triggering activity
    window.dispatchEvent(new MouseEvent('mousemove'))
  }

  const handleDiscard = () => {
    if (activeEntry) stopTimer(activeEntry.id)
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 ml-56 min-h-screen overflow-y-auto">
        <TopBar />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
      {isIdle && idleSince && (
        <IdlePrompt
          idleSince={idleSince}
          onKeep={handleKeep}
          onDiscard={handleDiscard}
        />
      )}
    </div>
  )
}
