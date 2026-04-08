import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle, LogOut } from 'lucide-react'

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12"/>
    </svg>
  )
}
import { useMe } from '@/lib/api/hooks/auth.hooks'
import { useDisconnectGithub } from '@/lib/api/hooks/github.hooks'
import { githubService } from '@/lib/api/services/github.service'
import { useAuth } from '@/lib/api/hooks/auth.hooks'
import { useWorkspace, useDeleteWorkspace } from '@/lib/api/hooks/workspace.hooks'
import { useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/lib/useToast'
import { getApiError } from '@/lib/api/apiError'

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: me, isLoading } = useMe()
  const { mutate: disconnect, isPending: disconnecting } = useDisconnectGithub()
  const { user, logout } = useAuth()
  const { data: workspace } = useWorkspace()
  const { mutate: deleteWorkspace, isPending: deleting } = useDeleteWorkspace()
  const { toast } = useToast()
  const qc = useQueryClient()

  const githubStatus = searchParams.get('github')

  useEffect(() => {
    if (githubStatus) {
      qc.invalidateQueries({ queryKey: ['auth', 'me'] })
      if (githubStatus === 'connected') toast('GitHub connected successfully!', 'success')
      if (githubStatus === 'error') toast('Failed to connect GitHub. Please try again.', 'error')
      const t = setTimeout(() => setSearchParams({}, { replace: true }), 3000)
      return () => clearTimeout(t)
    }
  }, [githubStatus, qc, setSearchParams, toast])

  const handleConnect = async () => {
    try {
      const url = await githubService.getConnectURL()
      window.location.href = url
    } catch (err) {
      toast(getApiError(err, 'Failed to get GitHub URL'), 'error')
    }
  }

  const handleDisconnect = () => {
    disconnect(undefined, {
      onSuccess: () => toast('GitHub disconnected', 'info'),
      onError: (err) => toast(getApiError(err, 'Failed to disconnect GitHub'), 'error'),
    })
  }

  const handleDeleteWorkspace = () => {
    if (!workspace) return
    if (!window.confirm(`Delete "${workspace.name}"? This will remove all members and cannot be undone.`)) return
    deleteWorkspace(undefined, {
      onSuccess: () => { toast('Workspace deleted', 'info'); logout() },
      onError: (err) => toast(getApiError(err, 'Failed to delete workspace'), 'error'),
    })
  }

  const isGithubConnected = !!me?.githubLogin

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage your account and integrations</p>
      </div>

      {/* Account */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Account</h2>
        </div>
        <div className="px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>

      {/* GitHub Integration */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Integrations</h2>
        </div>
        <div className="px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
              <GithubIcon className="w-5 h-5 text-gray-700" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">GitHub</p>
              {isLoading ? (
                <p className="text-xs text-gray-400 mt-0.5">Loading...</p>
              ) : isGithubConnected ? (
                <p className="text-xs text-green-600 mt-0.5 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Connected as <span className="font-medium">@{me.githubLogin}</span>
                </p>
              ) : (
                <p className="text-xs text-gray-400 mt-0.5">Not connected</p>
              )}
            </div>
          </div>

          {isGithubConnected ? (
            <button
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="text-sm text-red-500 hover:text-red-600 font-medium disabled:opacity-50 transition-colors"
            >
              {disconnecting ? 'Disconnecting...' : 'Disconnect'}
            </button>
          ) : (
            <button
              onClick={handleConnect}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#24292e' }}
            >
              <GithubIcon className="w-4 h-4" />
              Connect GitHub
            </button>
          )}
        </div>
      </div>

      {/* Danger Zone — only shown to workspace admins */}
      {workspace && me?.role === 'admin' && (
        <div className="bg-white rounded-xl border border-red-200 shadow-sm">
          <div className="px-6 py-4 border-b border-red-100">
            <h2 className="text-sm font-semibold text-red-600">Danger Zone</h2>
          </div>
          <div className="px-6 py-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-800">Delete workspace</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Permanently deletes <span className="font-medium">{workspace.name}</span> and removes all members. This cannot be undone.
              </p>
            </div>
            <button
              onClick={handleDeleteWorkspace}
              disabled={deleting}
              className="shrink-0 px-4 py-2 rounded-lg bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete Workspace'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
