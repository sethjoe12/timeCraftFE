import { Routes, Route, Navigate } from 'react-router-dom'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import TimerPage from '@/pages/Timer'
import TimeEntries from '@/pages/TimeEntries'
import Projects from '@/pages/Projects'
import Settings from '@/pages/Settings'
import Team from '@/pages/Team'
import Join from '@/pages/Join'
import AppLayout from '@/components/layouts/AppLayout'
import ProtectedRoute from '@/components/ProtectedRoute'

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/join" element={<Join />} />

      {/* Protected — all share AppLayout */}
      <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />

      {/* Placeholders for upcoming weeks */}
      <Route path="/timer" element={<ProtectedLayout><TimerPage /></ProtectedLayout>} />
      <Route path="/projects" element={<ProtectedLayout><Projects /></ProtectedLayout>} />
      <Route path="/time-entries" element={<ProtectedLayout><TimeEntries /></ProtectedLayout>} />
      <Route path="/team" element={<ProtectedLayout><Team /></ProtectedLayout>} />
      <Route path="/settings" element={<ProtectedLayout><Settings /></ProtectedLayout>} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

