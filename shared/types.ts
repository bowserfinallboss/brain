export const PRIORITIES = ['Baixa', 'Média', 'Alta', 'Crítica'] as const
export type Priority = (typeof PRIORITIES)[number]

export const IDEA_STATUSES = [
  'Rascunho',
  'Em análise',
  'Validada',
  'Descartada',
  'Convertida em projeto',
] as const
export type IdeaStatus = (typeof IDEA_STATUSES)[number]

export const PROJECT_STATUSES = [
  'Planejamento',
  'Em andamento',
  'Pausado',
  'Concluído',
  'Cancelado',
] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export const PHASE_STATUSES = ['Não iniciada', 'Em andamento', 'Concluída'] as const
export type PhaseStatus = (typeof PHASE_STATUSES)[number]

export const TASK_STATUSES = ['Backlog', 'A fazer', 'Em andamento', 'Em revisão', 'Concluído'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const BOARD_STATUSES: TaskStatus[] = ['A fazer', 'Em andamento', 'Em revisão', 'Concluído']

export const MILESTONE_STATUSES = ['Pendente', 'Concluído'] as const
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number]

export interface Subtask {
  id: string
  taskId: string
  title: string
  completed: boolean
}

export interface Task {
  id: string
  projectId: string
  phaseId: string | null
  title: string
  description: string | null
  status: TaskStatus
  priority: Priority
  dueDate: string | null
  createdAt: string
  updatedAt: string
  subtasks: Subtask[]
}

export interface Phase {
  id: string
  projectId: string
  name: string
  description: string | null
  startDate: string | null
  endDate: string | null
  status: PhaseStatus
  order: number
  createdAt: string
  updatedAt: string
  progress: number
  taskCount: number
}

export interface Milestone {
  id: string
  projectId: string
  name: string
  date: string
  status: MilestoneStatus
  overdue: boolean
}

export interface Decision {
  id: string
  projectId: string
  title: string
  decision: string
  reason: string | null
  date: string
  createdAt: string
}

export interface Idea {
  id: string
  title: string
  summary: string | null
  problem: string | null
  hypothesis: string | null
  objective: string | null
  expectedResult: string | null
  priority: Priority
  status: IdeaStatus
  archived: boolean
  convertedProjectId: string | null
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  description: string | null
  status: ProjectStatus
  priority: Priority
  startDate: string | null
  deadline: string | null
  archived: boolean
  ideaId: string | null
  createdAt: string
  updatedAt: string
  canvasProblem: string | null
  canvasAudience: string | null
  canvasObjective: string | null
  canvasHypothesis: string | null
  canvasExpectedResult: string | null
  canvasScope: string | null
  canvasOutOfScope: string | null
  canvasRisks: string | null
  progress: number
  taskTotal: number
  taskDone: number
  taskInProgress: number
  taskOverdue: number
  currentPhase: Phase | null
  nextMilestone: Milestone | null
}

export interface DashboardData {
  activeProjects: number
  openIdeas: number
  completedProjects: number
  overdueTasks: number
  upcomingMilestones: (Milestone & { projectName: string })[]
}
