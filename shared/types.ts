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
  deliverable: string | null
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
  upcomingDeliveries: UpcomingDelivery[]
}

export interface UpcomingDelivery {
  id: string
  title: string
  dueDate: string
  projectId: string
  projectName: string
  overdue: boolean
}

/** Template padrão de fases do roadmap (Product Lifecycle). */
export const DEFAULT_PHASE_TEMPLATE: { name: string; description: string; deliverable: string }[] = [
  {
    name: 'Discovery',
    description: 'Entender o problema, levantar requisitos, identificar oportunidades e definir objetivos.',
    deliverable: 'Requisitos e escopo',
  },
  {
    name: 'Planning',
    description: 'Idealizar a solução, definir prioridades, estimar esforços e organizar as entregas.',
    deliverable: 'Roadmap e backlog',
  },
  {
    name: 'Delivery',
    description: 'Desenvolver a solução de forma incremental, acompanhando entregas e impedimentos.',
    deliverable: 'Incrementos funcionais',
  },
  {
    name: 'Validation',
    description: 'Homologar as entregas e validar os requisitos e critérios de aceite com os stakeholders.',
    deliverable: 'Solução homologada',
  },
  {
    name: 'Go-Live',
    description: 'Disponibilizar a solução em produção, acompanhar sua estabilidade e avaliar resultados.',
    deliverable: 'Solução em produção',
  },
]

// ---------------------------------------------------------------- Rotina

export const CATEGORY_COLORS = ['slate', 'blue', 'emerald', 'amber', 'rose', 'violet'] as const
export type CategoryColor = (typeof CATEGORY_COLORS)[number]

export interface RoutineCategory {
  id: string
  name: string
  color: CategoryColor
  order: number
  createdAt: string
}

export interface ChecklistItem {
  id: string
  checklistId: string
  title: string
  completed: boolean
  order: number
  createdAt: string
}

export interface Checklist {
  id: string
  categoryId: string
  title: string
  order: number
  createdAt: string
  items: ChecklistItem[]
}
