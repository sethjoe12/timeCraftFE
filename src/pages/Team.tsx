import { useState } from 'react'
import { Users, Plus, Copy, Check, Link, Clock, TrendingUp } from 'lucide-react'
import { useWorkspace, useTeamStats, useCreateWorkspace, useCreateInvite, useJoinWorkspace } from '@/lib/api/hooks/workspace.hooks'
import { useAuth } from '@/lib/api/hooks/auth.hooks'
import { formatSeconds } from '@/lib/useElapsed'
import { useToast } from '@/lib/useToast'
import { getApiError } from '@/lib/api/apiError'
import type { InviteResponse } from '@/lib/api/services/workspace.service'

export default function Team() {
  const { data: workspace, isLoading } = useWorkspace()
  const { data: members = [] } = useTeamStats()
  const { mutate: createWorkspace, isPending: creating } = useCreateWorkspace()
  const { mutate: createInvite, isPending: inviting } = useCreateInvite()
  const { mutate: joinWorkspace, isPending: joining } = useJoinWorkspace()
  const { user } = useAuth()
  const { toast } = useToast()

  const [wsName, setWsName] = useState('')
  const [joinToken, setJoinToken] = useState('')
  const [invite, setInvite] = useState<InviteResponse | null>(null)
  const [copied, setCopied] = useState(false)
  const [mode, setMode] = useState<'create' | 'join'>('create')

  const handleCreateWorkspace = () => {
    if (!wsName.trim()) return
    createWorkspace(wsName.trim(), {
      onSuccess: () => toast('Workspace created!', 'success'),
      onError: (err) => toast(getApiError(err, 'Failed to create workspace'), 'error'),
    })
  }

  const handleJoin = () => {
    if (!joinToken.trim()) return
    joinWorkspace(joinToken.trim(), {
      onSuccess: () => toast('Joined workspace!', 'success'),
      onError: (err) => toast(getApiError(err, 'Invalid or expired invite token'), 'error'),
    })
  }

  const handleCreateInvite = () => {
    createInvite(undefined, {
      onSuccess: (data) => { setInvite(data); toast('Invite link generated', 'success') },
      onError: (err) => toast(getApiError(err, 'Failed to generate invite'), 'error'),
    })
  }

  const handleCopy = () => {
    if (!invite) return
    navigator.clipboard.writeText(invite.inviteUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return <div className="text-sm text-gray-400 p-6">Loading...</div>
  }

  // No workspace yet
  if (!workspace) {
    return (
      <div className="max-w-md mx-auto mt-12 space-y-4">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-3">
            <Users className="w-7 h-7 text-purple-400" />
          </div>
          <h1 className="text-xl font-bold text-gray-800">Team Workspace</h1>
          <p className="text-sm text-gray-400 mt-1">Create a workspace or join an existing one</p>
        </div>

        {/* Toggle */}
        <div className="flex rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => setMode('create')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'create' ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
          >
            Create workspace
          </button>
          <button
            onClick={() => setMode('join')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'join' ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
          >
            Join with invite
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-3">
          {mode === 'create' ? (
            <>
              <input
                type="text"
                placeholder="Workspace name (e.g. Acme Engineering)"
                value={wsName}
                onChange={(e) => setWsName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkspace()}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              <button
                onClick={handleCreateWorkspace}
                disabled={creating || !wsName.trim()}
                className="w-full py-2.5 rounded-lg text-white text-sm font-medium disabled:opacity-50"
                style={{ backgroundColor: '#4fc3d4' }}
              >
                {creating ? 'Creating...' : 'Create Workspace'}
              </button>
            </>
          ) : (
            <>
              <input
                type="text"
                placeholder="Paste invite token here"
                value={joinToken}
                onChange={(e) => setJoinToken(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              <button
                onClick={handleJoin}
                disabled={joining || !joinToken.trim()}
                className="w-full py-2.5 rounded-lg text-white text-sm font-medium disabled:opacity-50"
                style={{ backgroundColor: '#4fc3d4' }}
              >
                {joining ? 'Joining...' : 'Join Workspace'}
              </button>
            </>
          )}
        </div>
      </div>
    )
  }

  // Has workspace — show team dashboard
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">{workspace.name}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{members.length} member{members.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={handleCreateInvite}
          disabled={inviting}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          style={{ backgroundColor: '#4fc3d4' }}
        >
          <Plus className="w-4 h-4" />
          Invite Member
        </button>
      </div>

      {/* Invite link card */}
      {invite && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <Link className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Invite link generated</span>
            <span className="text-xs text-gray-400 ml-auto">Expires in {invite.expiresIn}</span>
          </div>
          <div className="flex gap-2">
            <input
              readOnly
              value={invite.inviteUrl}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-600 bg-gray-50 font-mono"
            />
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-sm font-medium shrink-0"
              style={{ backgroundColor: copied ? '#22c55e' : '#4fc3d4' }}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">Share this link with your team. They'll need to be logged in to join.</p>
        </div>
      )}

      {/* Member cards */}
      {members.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">Just you so far</p>
          <p className="text-xs text-gray-400 mt-1">Invite your team using the button above</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m) => (
            <div key={m.userId} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ backgroundColor: '#4fc3d4' }}>
                  {m.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-800 truncate">{m.name}</p>
                    {m.userId === user?.id && (
                      <span className="text-xs text-gray-400">(you)</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 truncate">{m.email}</p>
                </div>
                <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${m.role === 'admin' ? 'bg-purple-50 text-purple-600' : 'bg-gray-100 text-gray-500'}`}>
                  {m.role}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-gray-50 pt-4">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-orange-400" />
                  <div>
                    <p className="text-xs text-gray-400">Today</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {m.todaySeconds > 0 ? formatSeconds(m.todaySeconds) : '—'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                  <div>
                    <p className="text-xs text-gray-400">This week</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {m.weekSeconds > 0 ? formatSeconds(m.weekSeconds) : '—'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
