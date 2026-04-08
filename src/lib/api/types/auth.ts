export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'member'
  workspaceId: number | null
  githubLogin?: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: User
  expiresIn: number
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface RefreshRequest {
  refreshToken: string
}
