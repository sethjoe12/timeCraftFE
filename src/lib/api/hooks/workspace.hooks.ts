import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { workspaceService } from '../services/workspace.service'

export const useWorkspace = () =>
  useQuery({
    queryKey: ['workspace'],
    queryFn: () => workspaceService.get(),
  })

export const useTeamStats = () =>
  useQuery({
    queryKey: ['workspace', 'team'],
    queryFn: () => workspaceService.getTeamStats(),
    refetchInterval: 30000,
  })

export const useCreateWorkspace = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (name: string) => workspaceService.create(name),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workspace'] }),
  })
}

export const useCreateInvite = () =>
  useMutation({
    mutationFn: () => workspaceService.createInvite(),
  })

export const useJoinWorkspace = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (token: string) => workspaceService.join(token),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workspace'] }),
  })
}

export const useDeleteWorkspace = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => workspaceService.deleteWorkspace(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workspace'] }),
  })
}
