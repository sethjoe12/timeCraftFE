import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Users, CheckCircle, XCircle } from 'lucide-react'
import { useJoinWorkspace } from '@/lib/api/hooks/workspace.hooks'
import { tokenUtils } from '@/lib/api/tokenUtils'

export default function Join() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''
  const { mutate: join, isPending, isSuccess, isError, error } = useJoinWorkspace()
  const [workspaceName, setWorkspaceName] = useState('')

  const isLoggedIn = !!tokenUtils.getAccessToken()

  useEffect(() => {
    if (!isLoggedIn && token) {
      // Save token to sessionStorage so we can use it after login
      sessionStorage.setItem('pendingInviteToken', token)
      navigate(`/login?next=/join?token=${token}`)
    }
  }, [isLoggedIn, token, navigate])

  const handleJoin = () => {
    join(token, {
      onSuccess: (ws) => {
        setWorkspaceName(ws.name)
        setTimeout(() => navigate('/team'), 2000)
      },
    })
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f3ef]">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 max-w-sm w-full text-center">
          <XCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-600">Invalid invite link</p>
          <p className="text-xs text-gray-400 mt-1">This link is missing a token.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f3ef]">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-10 max-w-sm w-full text-center">
        {isSuccess ? (
          <>
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <h2 className="text-lg font-bold text-gray-800">You joined!</h2>
            <p className="text-sm text-gray-500 mt-1">
              Welcome to <span className="font-semibold">{workspaceName}</span>. Redirecting...
            </p>
          </>
        ) : (
          <>
            <div className="w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-4">
              <Users className="w-7 h-7 text-purple-400" />
            </div>
            <h2 className="text-lg font-bold text-gray-800">You've been invited!</h2>
            <p className="text-sm text-gray-500 mt-1 mb-6">Click below to join the workspace.</p>

            {isError && (
              <div className="mb-4 text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {(error as Error)?.message ?? 'Invalid or expired invite'}
              </div>
            )}

            <button
              onClick={handleJoin}
              disabled={isPending}
              className="w-full py-3 rounded-lg text-white font-medium text-sm disabled:opacity-50"
              style={{ backgroundColor: '#4fc3d4' }}
            >
              {isPending ? 'Joining...' : 'Accept Invite'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
