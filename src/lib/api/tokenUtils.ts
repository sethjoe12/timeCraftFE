import type { User } from './types/auth'

const ACCESS_TOKEN_KEY = 'timecraft_access_token'
const REFRESH_TOKEN_KEY = 'timecraft_refresh_token'
const USER_KEY = 'timecraft_user'

export const tokenUtils = {
  getAccessToken: (): string | null => localStorage.getItem(ACCESS_TOKEN_KEY),
  setAccessToken: (token: string) => localStorage.setItem(ACCESS_TOKEN_KEY, token),

  getRefreshToken: (): string | null => localStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string) => localStorage.setItem(REFRESH_TOKEN_KEY, token),

  getUser: (): User | null => {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try { return JSON.parse(raw) } catch { return null }
  },
  setUser: (user: User) => localStorage.setItem(USER_KEY, JSON.stringify(user)),

  clearTokens: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
}
