import { Navigate } from 'react-router-dom'
import { tokenUtils } from '@/lib/api/tokenUtils'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = tokenUtils.getAccessToken()
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}
