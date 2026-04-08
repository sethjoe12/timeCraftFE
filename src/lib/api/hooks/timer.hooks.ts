import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { timerService } from '../services/timer.service'
import type { StartRequest } from '../types/timer'

export const useActiveEntry = () =>
  useQuery({
    queryKey: ['timer', 'active'],
    queryFn: () => timerService.getActive(),
    refetchInterval: 5000,
  })

export const useTimeEntries = (limit = 20, offset = 0, date?: string, projectId?: number) =>
  useQuery({
    queryKey: ['timer', 'entries', limit, offset, date, projectId],
    queryFn: () => timerService.list(limit, offset, date, projectId),
  })

export const useDashboardStats = () =>
  useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => timerService.getDashboardStats(),
    refetchInterval: 10000,
  })

export const useProjects = () =>
  useQuery({
    queryKey: ['projects'],
    queryFn: () => timerService.listProjects(),
  })

export const useDailySummary = (date: string) =>
  useQuery({
    queryKey: ['reports', 'daily', date],
    queryFn: () => timerService.getDailySummary(date),
    enabled: !!date,
  })

export const useWeeklyTimesheet = (weekStart: string) =>
  useQuery({
    queryKey: ['reports', 'weekly', weekStart],
    queryFn: () => timerService.getWeeklyTimesheet(weekStart),
    enabled: !!weekStart,
  })

export const useStartTimer = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: StartRequest) => timerService.start(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['timer'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useStopTimer = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => timerService.stop(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['timer'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useUpdateNote = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) =>
      timerService.updateNote(id, note),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['timer', 'entries'] }),
  })
}

export const useDeleteEntry = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => timerService.deleteEntry(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['timer', 'entries'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useProjectStats = () =>
  useQuery({
    queryKey: ['projects', 'stats'],
    queryFn: () => timerService.getProjectStats(),
  })

export const useCreateProject = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ name, workspaceId }: { name: string; workspaceId: number }) =>
      timerService.createProject(name, workspaceId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  })
}
