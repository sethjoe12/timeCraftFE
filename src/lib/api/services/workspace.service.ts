import { apiClient } from '../apiClient'

export interface WorkspaceResponse {
  id: number
  name: string
}

export interface InviteResponse {
  token: string
  inviteUrl: string
  expiresIn: string
}

export interface MemberStats {
  userId: number
  name: string
  email: string
  role: string
  todaySeconds: number
  weekSeconds: number
  entryCount: number
}

class WorkspaceService {
  async create(name: string): Promise<WorkspaceResponse> {
    const res = await apiClient.post<WorkspaceResponse>('/workspace', { name })
    return res.data
  }

  async get(): Promise<WorkspaceResponse | null> {
    try {
      const res = await apiClient.get<WorkspaceResponse>('/workspace')
      return res.data
    } catch {
      return null
    }
  }

  async createInvite(): Promise<InviteResponse> {
    const res = await apiClient.post<InviteResponse>('/workspace/invite')
    return res.data
  }

  async join(token: string): Promise<WorkspaceResponse> {
    const res = await apiClient.post<WorkspaceResponse>('/workspace/join', { token })
    return res.data
  }

  async getTeamStats(): Promise<MemberStats[]> {
    const res = await apiClient.get<{ members: MemberStats[] }>('/workspace/team')
    return res.data.members ?? []
  }

  async deleteWorkspace(): Promise<void> {
    await apiClient.delete('/workspace')
  }
}

export const workspaceService = new WorkspaceService()
