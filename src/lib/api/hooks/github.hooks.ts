import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { githubService } from '../services/github.service'

export const useGithubRepos = (enabled: boolean) =>
  useQuery({
    queryKey: ['github', 'repos'],
    queryFn: () => githubService.listRepos(),
    enabled,
  })

export const useGithubBranches = (repo: string | null) =>
  useQuery({
    queryKey: ['github', 'branches', repo],
    queryFn: () => githubService.listBranches(repo!),
    enabled: !!repo,
  })

export const useDisconnectGithub = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => githubService.disconnect(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['auth', 'me'] }),
  })
}
