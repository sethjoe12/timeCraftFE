import { useState } from 'react'
import { Play, Square, ChevronDown } from 'lucide-react'
import {
  useActiveEntry,
  useStartTimer,
  useStopTimer,
  useTimeEntries,
  useProjects,
} from '@/lib/api/hooks/timer.hooks'
import { useGithubRepos, useGithubBranches } from '@/lib/api/hooks/github.hooks'
import { useMe } from '@/lib/api/hooks/auth.hooks'
import { useElapsed, formatSeconds } from '@/lib/useElapsed'
import GitTag from '@/components/GitTag'
import { useToast } from '@/lib/useToast'
import { getApiError } from '@/lib/api/apiError'

export default function Timer() {
  const { data: activeEntry, isLoading: loadingActive } = useActiveEntry()
  const { data: entries = [] } = useTimeEntries()
  const { data: projects = [] } = useProjects()
  const { mutate: startTimer, isPending: starting } = useStartTimer()
  const { mutate: stopTimer, isPending: stopping } = useStopTimer()
  const { data: me } = useMe()

  const [note, setNote] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState<number | undefined>()
  const [selectedRepo, setSelectedRepo] = useState<string>('')
  const [selectedBranch, setSelectedBranch] = useState<string>('')

  const isGithubConnected = !!me?.githubLogin
  const { data: repos = [] } = useGithubRepos(isGithubConnected)
  const { data: branches = [] } = useGithubBranches(selectedRepo || null)

  const { toast } = useToast()
  const elapsed = useElapsed(activeEntry?.startTime ?? null)
  const isRunning = !!activeEntry

  const handleStart = () => {
    startTimer(
      { projectId: selectedProjectId, note: note || undefined, repo: selectedRepo || undefined, branch: selectedBranch || undefined },
      {
        onSuccess: () => toast('Timer started', 'success'),
        onError: (err) => toast(getApiError(err, 'Failed to start timer'), 'error'),
      }
    )
  }

  const handleStop = () => {
    if (!activeEntry) return
    stopTimer(activeEntry.id, {
      onSuccess: () => toast('Timer stopped', 'success'),
      onError: (err) => toast(getApiError(err, 'Failed to stop timer'), 'error'),
    })
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Timer card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
        {/* Elapsed time */}
        <div
          className="text-6xl font-mono font-bold tracking-tight mb-6"
          style={{ color: isRunning ? '#4fc3d4' : '#1f2937' }}
        >
          {loadingActive ? '--:--:--' : elapsed}
        </div>

        {/* Note input */}
        <input
          type="text"
          placeholder="What are you working on?"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={isRunning}
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 mb-4 focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:bg-gray-50 disabled:cursor-not-allowed"
        />

        {/* Project selector */}
        <div className="relative mb-6">
          <select
            value={selectedProjectId ?? ''}
            onChange={(e) =>
              setSelectedProjectId(e.target.value ? Number(e.target.value) : undefined)
            }
            disabled={isRunning}
            className="w-full appearance-none border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:bg-gray-50 disabled:cursor-not-allowed"
          >
            <option value="">No project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        {/* GitHub repo + branch — only if connected */}
        {isGithubConnected && (
          <div className="flex gap-2 mb-6">
            <div className="relative flex-1">
              <select
                value={selectedRepo}
                onChange={(e) => { setSelectedRepo(e.target.value); setSelectedBranch('') }}
                disabled={isRunning}
                className="w-full appearance-none border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:bg-gray-50 disabled:cursor-not-allowed"
              >
                <option value="">No repo</option>
                {repos.map((r) => (
                  <option key={r.full_name} value={r.full_name}>{r.full_name}</option>
                ))}
              </select>
              <svg className="absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12"/></svg>
            </div>
            <div className="relative flex-1">
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                disabled={isRunning || !selectedRepo}
                className="w-full appearance-none border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:bg-gray-50 disabled:cursor-not-allowed"
              >
                <option value="">No branch</option>
                {branches.map((b) => (
                  <option key={b.name} value={b.name}>{b.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        )}

        {/* Start / Stop button */}
        {isRunning ? (
          <button
            onClick={handleStop}
            disabled={stopping}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-white font-medium transition-colors disabled:opacity-50"
            style={{ backgroundColor: '#ef4444' }}
          >
            <Square className="w-4 h-4 fill-white" />
            {stopping ? 'Stopping...' : 'Stop Timer'}
          </button>
        ) : (
          <button
            onClick={handleStart}
            disabled={starting}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-white font-medium transition-colors disabled:opacity-50"
            style={{ backgroundColor: '#4fc3d4' }}
          >
            <Play className="w-4 h-4 fill-white" />
            {starting ? 'Starting...' : 'Start Timer'}
          </button>
        )}

        {isRunning && activeEntry && (
          <p className="text-xs text-gray-400 mt-3">
            Started at {new Date(activeEntry.startTime).toLocaleTimeString()}
          </p>
        )}
      </div>

      {/* Recent entries */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-sm">Recent Entries</h2>
        </div>
        {entries.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-400">
            No entries yet. Start your first timer above.
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {entries.map((e) => (
              <li key={e.id} className="px-6 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-gray-700">{e.note ?? 'No description'}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(e.startTime).toLocaleDateString()} ·{' '}
                    {new Date(e.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <GitTag repo={e.repo} branch={e.branch} />
                </div>
                <span className="text-sm font-medium text-gray-600 shrink-0">
                  {e.duration != null ? formatSeconds(e.duration) : <span className="text-cyan-500">running</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
