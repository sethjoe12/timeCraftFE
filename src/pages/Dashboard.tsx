import { Clock, FolderKanban, Users, TrendingUp, Play } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useDashboardStats, useWeeklyTimesheet } from '@/lib/api/hooks/timer.hooks'
import { useElapsed, formatSeconds } from '@/lib/useElapsed'
import { useNavigate } from 'react-router-dom'

function getWeekStart() {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().slice(0, 10)
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { data: stats } = useDashboardStats()
  const { data: weeklyData } = useWeeklyTimesheet(getWeekStart())

  const todayFormatted = stats ? formatSeconds(stats.todaySeconds) : '0m'
  const weekFormatted = stats ? formatSeconds(stats.weekSeconds) : '0m'
  const projectCount = stats?.projectCount ?? 0
  const activeEntry = stats?.activeEntry ?? null
  const recentEntries = stats?.recentEntries ?? []
  const showNudge = stats != null && !activeEntry && stats.todaySeconds === 0

  // Build chart data — fill all 7 days of week even if no entries
  const chartData = (() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const map: Record<string, number> = {}
    weeklyData?.timesheet?.forEach((r) => {
      const d = new Date(r.day)
      const label = days[d.getDay() === 0 ? 6 : d.getDay() - 1]
      map[label] = Math.round(r.totalSeconds / 3600 * 10) / 10
    })
    return days.map((d) => ({ day: d, hours: map[d] ?? 0 }))
  })()

  return (
    <div className="space-y-6">
      {/* Nudge banner — no timer running and nothing logged today */}
      {showNudge && (
        <div className="rounded-xl px-5 py-3 flex items-center justify-between bg-amber-50 border border-amber-200">
          <div className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-amber-800">No time logged today — start a timer?</span>
          </div>
          <button
            onClick={() => navigate('/timer')}
            className="flex items-center gap-1.5 text-xs font-medium text-white px-3 py-1.5 rounded-lg"
            style={{ backgroundColor: '#4fc3d4' }}
          >
            <Play className="w-3 h-3 fill-white" />
            Start Timer
          </button>
        </div>
      )}

      {/* Active timer banner */}
      {activeEntry && <ActiveBanner startTime={activeEntry.startTime} />}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today" value={todayFormatted} sub="Logged today" icon={Clock} iconColor="text-orange-400" iconBg="bg-orange-50" />
        <StatCard label="This Week" value={weekFormatted} sub="Logged this week" icon={TrendingUp} iconColor="text-green-500" iconBg="bg-green-50" />
        <StatCard label="Projects" value={String(projectCount)} sub={projectCount === 1 ? '1 project' : `${projectCount} projects`} icon={FolderKanban} iconColor="text-blue-500" iconBg="bg-blue-50" />
        <StatCard label="Team Members" value="1" sub="Just you for now" icon={Users} iconColor="text-purple-500" iconBg="bg-purple-50" />
      </div>

      {/* Chart + Recent entries */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Weekly bar chart */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="font-semibold text-gray-800 text-sm mb-1">Hours This Week</h2>
          <p className="text-xs text-gray-400 mb-4">Daily breakdown</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} barSize={24}>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="h" />
              <Tooltip
                formatter={(v) => [`${v}h`, 'Hours']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="hours" fill="#4fc3d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent entries */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 text-sm">Recent Entries</h2>
            <p className="text-xs text-gray-400 mt-0.5">Last 5 sessions</p>
          </div>
          {recentEntries.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <Clock className="w-7 h-7 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No entries yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {recentEntries.map((e) => (
                <li key={e.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-gray-700 truncate">{e.note ?? 'No description'}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(e.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-gray-500 shrink-0">
                    {e.duration != null ? formatSeconds(e.duration) : (
                      <span style={{ color: '#4fc3d4' }}>live</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function ActiveBanner({ startTime }: { startTime: string }) {
  const elapsed = useElapsed(startTime)
  return (
    <div className="rounded-xl px-5 py-3 flex items-center justify-between text-white" style={{ backgroundColor: '#4fc3d4' }}>
      <div className="flex items-center gap-3">
        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
        <span className="text-sm font-medium">Timer running</span>
      </div>
      <span className="font-mono font-bold text-lg">{elapsed}</span>
    </div>
  )
}

function StatCard({ label, value, sub, icon: Icon, iconColor, iconBg }: {
  label: string
  value: string
  sub: string
  icon: LucideIcon
  iconColor: string
  iconBg: string
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-full ${iconBg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-800 leading-tight">{value}</p>
        <p className="text-xs text-gray-400 mt-0.5 truncate">{sub}</p>
      </div>
    </div>
  )
}
