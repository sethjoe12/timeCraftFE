import { apiClient } from '../apiClient'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../types/auth'

class AuthService {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/register', data)
    return res.data
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login', data)
    return res.data
  }

  async me(): Promise<User> {
    const res = await apiClient.get<User>('/auth/me')
    return res.data
  }
}

export const authService = new AuthService()
