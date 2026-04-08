import { useState } from 'react'
import { Trash2, Pencil, Check, X } from 'lucide-react'
import { useTimeEntries, useProjects, useUpdateNote, useDeleteEntry, useDailySummary, useWeeklyTimesheet } from '@/lib/api/hooks/timer.hooks'
import { formatSeconds } from '@/lib/useElapsed'
import GitTag from '@/components/GitTag'
import { useToast } from '@/lib/useToast'
import { getApiError } from '@/lib/api/apiError'

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function getWeekStart() {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().slice(0, 10)
}

export default function TimeEntries() {
  const [dateFilter, setDateFilter] = useState('')
  const [tab, setTab] = useState<'entries' | 'daily' | 'weekly'>('entries')

  const { data: entries = [], isLoading } = useTimeEntries(50, 0, dateFilter || undefined)
  const { data: projects = [] } = useProjects()
  const { data: dailyData } = useDailySummary(todayStr())
  const { data: weeklyData } = useWeeklyTimesheet(getWeekStart())
  const { mutate: updateNote } = useUpdateNote()
  const { mutate: deleteEntry } = useDeleteEntry()
  const { toast } = useToast()

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p.name]))

  const [editingId, setEditingId] = useState<number | null>(null)
  const [editNote, setEditNote] = useState('')

  const startEdit = (id: number, note: string | null) => {
    setEditingId(id)
    setEditNote(note ?? '')
  }

  const saveEdit = (id: number) => {
    updateNote(
      { id, note: editNote },
      {
        onSuccess: () => toast('Note updated', 'success'),
        onError: (err) => toast(getApiError(err, 'Failed to update note'), 'error'),
      }
    )
    setEditingId(null)
  }

  const handleDelete = (id: number) => {
    deleteEntry(id, {
      onSuccess: () => toast('Entry deleted', 'info'),
      onError: (err) => toast(getApiError(err, 'Failed to delete entry'), 'error'),
    })
  }

  const exportCSV = () => {
    const rows = [['ID', 'Date', 'Start', 'End', 'Duration', 'Project', 'Note']]
    entries.forEach((e) => {
      rows.push([
        String(e.id),
        new Date(e.startTime).toLocaleDateString(),
        new Date(e.startTime).toLocaleTimeString(),
        e.endTime ? new Date(e.endTime).toLocaleTimeString() : '',
        e.duration != null ? formatSeconds(e.duration) : 'running',
        e.projectId ? (projectMap[e.projectId] ?? '') : '',
        e.note ?? '',
      ])
    })
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `time-entries-${todayStr()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 bg-white border border-gray-200 rounded-lg p-1 w-fit">
        {(['entries', 'daily', 'weekly'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors"
            style={{
              backgroundColor: tab === t ? '#4fc3d4' : 'transparent',
              color: tab === t ? '#fff' : '#6b7280',
            }}
          >
            {t === 'entries' ? 'All Entries' : t === 'daily' ? 'Today' : 'This Week'}
          </button>
        ))}
      </div>

      {/* All Entries */}
      {tab === 'entries' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          {/* Filters + export */}
          <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center gap-3 justify-between">
            <div className="flex items-center gap-3">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              {dateFilter && (
                <button onClick={() => setDateFilter('')} className="text-xs text-gray-400 hover:text-gray-600">
                  Clear
                </button>
              )}
            </div>
            <button
              onClick={exportCSV}
              className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Export CSV
            </button>
          </div>

          {isLoading ? (
            <div className="px-6 py-10 text-center text-sm text-gray-400">Loading...</div>
          ) : entries.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-gray-400">No entries found.</div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {entries.map((e) => (
                <li key={e.id} className="px-6 py-3 flex items-center gap-4">
                  {/* Date/time */}
                  <div className="w-28 shrink-0">
                    <p className="text-xs font-medium text-gray-700">
                      {new Date(e.startTime).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(e.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {/* Note */}
                  <div className="flex-1 min-w-0">
                    {editingId === e.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          autoFocus
                          value={editNote}
                          onChange={(ev) => setEditNote(ev.target.value)}
                          onKeyDown={(ev) => { if (ev.key === 'Enter') saveEdit(e.id); if (ev.key === 'Escape') setEditingId(null) }}
                          className="flex-1 border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                        />
                        <button onClick={() => saveEdit(e.id)}><Check className="w-4 h-4 text-green-500" /></button>
                        <button onClick={() => setEditingId(null)}><X className="w-4 h-4 text-gray-400" /></button>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-700 truncate">{e.note ?? <span className="text-gray-300">No description</span>}</p>
                    )}
                    {e.projectId && (
                      <p className="text-xs text-gray-400 mt-0.5">{projectMap[e.projectId] ?? 'Project'}</p>
                    )}
                    <GitTag repo={e.repo} branch={e.branch} />
                  </div>

                  {/* Duration */}
                  <span className="text-sm font-medium text-gray-600 shrink-0">
                    {e.duration != null ? formatSeconds(e.duration) : <span style={{ color: '#4fc3d4' }}>running</span>}
                  </span>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => startEdit(e.id, e.note)} className="p-1 text-gray-300 hover:text-gray-500 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(e.id)} className="p-1 text-gray-300 hover:text-red-400 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Daily summary */}
      {tab === 'daily' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 text-sm">Today's Summary</h2>
            <p className="text-xs text-gray-400 mt-0.5">{todayStr()}</p>
          </div>
          {!dailyData?.summary?.length ? (
            <div className="px-6 py-10 text-center text-sm text-gray-400">No entries logged today.</div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {dailyData.summary.map((row, i) => (
                <li key={i} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700">{row.projectName}</p>
                    <p className="text-xs text-gray-400">{row.entryCount} {row.entryCount === 1 ? 'entry' : 'entries'}</p>
                  </div>
                  <span className="text-sm font-bold text-gray-800">{formatSeconds(row.totalSeconds)}</span>
                </li>
              ))}
              <li className="px-6 py-3 flex items-center justify-between bg-gray-50">
                <span className="text-sm font-semibold text-gray-700">Total</span>
                <span className="text-sm font-bold text-gray-800">
                  {formatSeconds(dailyData.summary.reduce((s, r) => s + r.totalSeconds, 0))}
                </span>
              </li>
            </ul>
          )}
        </div>
      )}

      {/* Weekly timesheet */}
      {tab === 'weekly' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-800 text-sm">This Week</h2>
              <p className="text-xs text-gray-400 mt-0.5">Week of {getWeekStart()}</p>
            </div>
          </div>
          {!weeklyData?.timesheet?.length ? (
            <div className="px-6 py-10 text-center text-sm text-gray-400">No entries this week.</div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {weeklyData.timesheet.map((row, i) => (
                <li key={i} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {new Date(row.day).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
                    </p>
                    <p className="text-xs text-gray-400">{row.entryCount} {row.entryCount === 1 ? 'entry' : 'entries'}</p>
                  </div>
                  <span className="text-sm font-bold text-gray-800">{formatSeconds(row.totalSeconds)}</span>
                </li>
              ))}
              <li className="px-6 py-3 flex items-center justify-between bg-gray-50">
                <span className="text-sm font-semibold text-gray-700">Week Total</span>
                <span className="text-sm font-bold text-gray-800">
                  {formatSeconds(weeklyData.timesheet.reduce((s, r) => s + r.totalSeconds, 0))}
                </span>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
