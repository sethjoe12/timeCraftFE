export interface TimeEntry {
  id: number
  userId: number
  projectId: number | null
  taskId: number | null
  startTime: string
  endTime: string | null
  duration: number | null
  note: string | null
  repo: string | null
  branch: string | null
  createdAt: string
}

export interface ActiveEntryResponse {
  entry: TimeEntry | null
}

export interface EntriesResponse {
  entries: TimeEntry[]
}

export interface StartRequest {
  projectId?: number
  note?: string
  repo?: string
  branch?: string
}

export interface DashboardStats {
  todaySeconds: number
  weekSeconds: number
  projectCount: number
  activeEntry: TimeEntry | null
  recentEntries: TimeEntry[]
}

export interface Project {
  id: number
  name: string
  workspaceId: number
  createdAt: string
}

export interface ProjectsResponse {
  projects: Project[]
}

export interface ProjectStat {
  projectId: number
  projectName: string
  totalSeconds: number
  entryCount: number
}

export interface ProjectStatsResponse {
  stats: ProjectStat[]
}

export interface DailySummaryRow {
  projectName: string
  totalSeconds: number
  entryCount: number
}

export interface WeeklyRow {
  day: string
  totalSeconds: number
  entryCount: number
}
