import { apiClient } from '../apiClient'
import type {
  TimeEntry,
  ActiveEntryResponse,
  EntriesResponse,
  StartRequest,
  DashboardStats,
  ProjectsResponse,
  ProjectStatsResponse,
  ProjectStat,
  Project,
  DailySummaryRow,
  WeeklyRow,
} from '../types/timer'

class TimerService {
  async start(data: StartRequest): Promise<TimeEntry> {
    const res = await apiClient.post<TimeEntry>('/timer/start', data)
    return res.data
  }

  async stop(id: number): Promise<TimeEntry> {
    const res = await apiClient.post<TimeEntry>(`/timer/stop/${id}`)
    return res.data
  }

  async getActive(): Promise<TimeEntry | null> {
    const res = await apiClient.get<ActiveEntryResponse>('/timer/active')
    return res.data.entry
  }

  async list(limit = 20, offset = 0, date?: string, projectId?: number): Promise<TimeEntry[]> {
    const res = await apiClient.get<EntriesResponse>('/timer/entries', {
      params: { limit, offset, date, projectId },
    })
    return res.data.entries ?? []
  }

  async updateNote(id: number, note: string): Promise<TimeEntry> {
    const res = await apiClient.put<TimeEntry>(`/timer/entries/${id}/note`, { note })
    return res.data
  }

  async deleteEntry(id: number): Promise<void> {
    await apiClient.delete(`/timer/entries/${id}`)
  }

  async getDailySummary(date: string): Promise<{ summary: DailySummaryRow[] }> {
    const res = await apiClient.get('/reports/daily', { params: { date } })
    return res.data
  }

  async getWeeklyTimesheet(weekStart: string): Promise<{ timesheet: WeeklyRow[] }> {
    const res = await apiClient.get('/reports/weekly', { params: { weekStart } })
    return res.data
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const res = await apiClient.get<DashboardStats>('/dashboard/stats')
    return res.data
  }

  async listProjects(): Promise<Project[]> {
    const res = await apiClient.get<ProjectsResponse>('/projects')
    return res.data.projects ?? []
  }

  async createProject(name: string, workspaceId: number): Promise<Project> {
    const res = await apiClient.post<Project>('/projects', { name, workspaceId })
    return res.data
  }

  async getProjectStats(): Promise<ProjectStat[]> {
    const res = await apiClient.get<ProjectStatsResponse>('/projects/stats')
    return res.data.stats ?? []
  }
}

export const timerService = new TimerService()
