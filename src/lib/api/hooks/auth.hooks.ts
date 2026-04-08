import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { authService } from '../services/auth.service'
import { tokenUtils } from '../tokenUtils'
import type { User } from '../types/auth'

export const useMe = () =>
  useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authService.me(),
    enabled: !!tokenUtils.getAccessToken(),
  })

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => {
    const token = tokenUtils.getAccessToken()
    return token ? tokenUtils.getUser() : null
  })
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!tokenUtils.getAccessToken())
  const navigate = useNavigate()

  const login = async (email: string, password: string, redirectTo = '/dashboard') => {
    const resp = await authService.login({ email, password })
    tokenUtils.setAccessToken(resp.accessToken)
    tokenUtils.setRefreshToken(resp.refreshToken)
    tokenUtils.setUser(resp.user)
    setUser(resp.user)
    setIsAuthenticated(true)
    navigate(redirectTo)
  }

  const register = async (name: string, email: string, password: string, redirectTo = '/login') => {
    await authService.register({ name, email, password })
    navigate(redirectTo)
  }

  const logout = () => {
    tokenUtils.clearTokens()
    setUser(null)
    setIsAuthenticated(false)
    navigate('/login')
  }

  return { user, isLoading: false, isAuthenticated, login, register, logout }
}
