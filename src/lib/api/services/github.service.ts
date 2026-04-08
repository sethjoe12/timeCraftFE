import { apiClient } from '../apiClient'

export interface GithubRepo {
  full_name: string
  name: string
  private: boolean
}

export interface GithubBranch {
  name: string
}

class GithubService {
  async getConnectURL(): Promise<string> {
    const res = await apiClient.get<{ url: string }>('/github/connect')
    return res.data.url
  }

  async disconnect(): Promise<void> {
    await apiClient.delete('/github/disconnect')
  }

  async listRepos(): Promise<GithubRepo[]> {
    const res = await apiClient.get<{ repos: GithubRepo[] }>('/github/repos')
    return res.data.repos ?? []
  }

  async listBranches(repo: string): Promise<GithubBranch[]> {
    const res = await apiClient.get<{ branches: GithubBranch[] }>('/github/branches', {
      params: { repo },
    })
    return res.data.branches ?? []
  }
}

export const githubService = new GithubService()
