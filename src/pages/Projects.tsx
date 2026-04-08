import { useState } from 'react'
import { FolderKanban, Plus, X, Clock, Users } from 'lucide-react'
import { useProjects, useCreateProject, useProjectStats } from '@/lib/api/hooks/timer.hooks'
import { useWorkspace } from '@/lib/api/hooks/workspace.hooks'
import { formatSeconds } from '@/lib/useElapsed'
import { useToast } from '@/lib/useToast'
import { getApiError } from '@/lib/api/apiError'
import { useNavigate } from 'react-router-dom'

export default function Projects() {
  const { data: workspace, isLoading: loadingWorkspace } = useWorkspace()
  const { data: projects = [], isLoading } = useProjects()
  const { data: projectStats = [] } = useProjectStats()
  const { mutate: createProject, isPending: creating } = useCreateProject()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')

  const handleCreate = () => {
    const trimmed = name.trim()
    if (!trimmed) {
      toast('Project name is required', 'warning')
      return
    }
    if (projects.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
      toast('A project with this name already exists', 'warning')
      return
    }
    createProject(
      { name: trimmed, workspaceId: workspace!.id },
      {
        onSuccess: () => {
          setName('')
          setShowForm(false)
          toast('Project created', 'success')
        },
        onError: (err) => toast(getApiError(err, 'Failed to create project'), 'error'),
      }
    )
  }

  const statsByProject = Object.fromEntries(projectStats.map((s) => [s.projectId, s]))

  if (loadingWorkspace) {
    return <div className="text-sm text-gray-400 p-6">Loading...</div>
  }

  // No workspace — gate the page
  if (!workspace) {
    return (
      <div className="max-w-md mx-auto mt-16 text-center">
        <div className="w-14 h-14 rounded-full bg-cyan-50 flex items-center justify-center mx-auto mb-4">
          <Users className="w-7 h-7 text-cyan-400" />
        </div>
        <h1 className="text-xl font-bold text-gray-800 mb-2">No workspace yet</h1>
        <p className="text-sm text-gray-400 mb-6">
          Projects belong to a workspace. Create or join a workspace first, then come back to set up your projects.
        </p>
        <button
          onClick={() => navigate('/team')}
          className="px-6 py-2.5 rounded-lg text-white text-sm font-medium"
          style={{ backgroundColor: '#4fc3d4' }}
        >
          Go to Team
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Projects</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {workspace.name} · {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#4fc3d4' }}
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">New Project</h2>
            <button onClick={() => { setShowForm(false); setName('') }}>
              <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
            </button>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              autoFocus
              className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
            <button
              onClick={handleCreate}
              disabled={creating}
              className="px-5 py-2 rounded-lg text-white text-sm font-medium disabled:opacity-50"
              style={{ backgroundColor: '#4fc3d4' }}
            >
              {creating ? 'Creating...' : 'Create'}
            </button>
          </div>
        </div>
      )}

      {/* Project list */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center text-sm text-gray-400">
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <FolderKanban className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">No projects yet</p>
          <p className="text-xs text-gray-400 mt-1">Create your first project to start organizing your time</p>
          <button
            onClick={() => setShowForm(true)}
            className="mt-4 px-5 py-2 rounded-lg text-white text-sm font-medium"
            style={{ backgroundColor: '#4fc3d4' }}
          >
            New Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => {
            const stat = statsByProject[p.id]
            const totalSecs = stat?.totalSeconds ?? 0
            const entryCount = stat?.entryCount ?? 0
            return (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: '#e0f7fa' }}
                  >
                    <FolderKanban className="w-5 h-5" style={{ color: '#4fc3d4' }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {entryCount === 0 ? 'No entries' : `${entryCount} entr${entryCount === 1 ? 'y' : 'ies'}`}
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-50 pt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{totalSecs > 0 ? formatSeconds(totalSecs) : '0m'} logged</span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(p.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
