// Camada de dados: substitui a antiga API Express (server/) chamando o Supabase direto.
// A segurança fica no banco (Row Level Security): cada usuário só enxerga as próprias linhas.
import { supabase } from '../lib/supabase'
import type {
  DashboardData,
  Decision,
  Idea,
  Milestone,
  Phase,
  Project,
  Subtask,
  Task,
} from '../../shared/types'

type Row = Record<string, unknown>
type Result<T> = { data: T | null; error: { message: string } | null }

function unwrap<T>({ data, error }: Result<T>): T {
  if (error) throw new Error(error.message)
  return data as T
}

/** Mantém só as colunas permitidas (equivalente ao zod que filtrava o body na API). */
function pick(data: Row, keys: readonly string[]): Row {
  const out: Row = {}
  for (const k of keys) if (data[k] !== undefined) out[k] = data[k]
  return out
}

// Inputs de <input type="date"> chegam como "YYYY-MM-DD". Guardamos meia-noite local,
// como a API antiga fazia, para não deslocar o dia em fusos atrás de UTC.
function toDate(value: unknown): string | null | undefined {
  if (value === undefined) return undefined
  if (value === null || value === '') return null
  const str = String(value)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return str
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d).toISOString()
}

function normalizeDates(data: Row, keys: string[]): Row {
  const out = { ...data }
  for (const k of keys) if (k in out) out[k] = toDate(out[k])
  return out
}

const isPast = (date: string | null | undefined, now = new Date()) => !!date && new Date(date) < now

function computeTaskStats(tasks: { status: string; dueDate: string | null }[]) {
  const total = tasks.length
  const done = tasks.filter((t) => t.status === 'Concluído').length
  const inProgress = tasks.filter((t) => t.status === 'Em andamento').length
  const overdue = tasks.filter((t) => isPast(t.dueDate) && t.status !== 'Concluído').length
  const progress = total === 0 ? 0 : Math.round((done / total) * 100)
  return { total, done, inProgress, overdue, progress }
}

// ---------------------------------------------------------------- Ideias

const IDEA_COLS = ['title', 'summary', 'problem', 'hypothesis', 'objective', 'expectedResult', 'priority', 'status'] as const

export const ideasDb = {
  list: async (archived: boolean) =>
    unwrap<Idea[]>(
      await supabase.from('ideas').select('*').eq('archived', archived).order('createdAt', { ascending: false }),
    ),
  get: async (id: string) => unwrap<Idea>(await supabase.from('ideas').select('*').eq('id', id).single()),
  create: async (data: Partial<Idea>) =>
    unwrap<Idea>(await supabase.from('ideas').insert(pick(data, IDEA_COLS)).select().single()),
  update: async (id: string, data: Partial<Idea>) =>
    unwrap<Idea>(await supabase.from('ideas').update(pick(data, IDEA_COLS)).eq('id', id).select().single()),
  archive: async (id: string, archived: boolean) =>
    unwrap<Idea>(await supabase.from('ideas').update({ archived }).eq('id', id).select().single()),
  remove: async (id: string) => {
    unwrap(await supabase.from('ideas').delete().eq('id', id))
  },
  convert: async (id: string) => {
    const idea = await ideasDb.get(id)
    const project = unwrap<Row>(
      await supabase
        .from('projects')
        .insert({
          name: idea.title,
          description: idea.summary,
          ideaId: idea.id,
          priority: idea.priority,
          canvasProblem: idea.problem,
          canvasObjective: idea.objective,
          canvasHypothesis: idea.hypothesis,
          canvasExpectedResult: idea.expectedResult,
        })
        .select()
        .single(),
    )
    unwrap(
      await supabase
        .from('ideas')
        .update({ status: 'Convertida em projeto', convertedProjectId: project.id })
        .eq('id', idea.id),
    )
    return project
  },
}

// ---------------------------------------------------------------- Projetos

const PROJECT_COLS = [
  'name', 'description', 'status', 'priority', 'startDate', 'deadline', 'ideaId',
  'canvasProblem', 'canvasAudience', 'canvasObjective', 'canvasHypothesis',
  'canvasExpectedResult', 'canvasScope', 'canvasOutOfScope', 'canvasRisks',
] as const

type TaskRow = { projectId: string; phaseId: string | null; status: string; dueDate: string | null }
type PhaseRow = Row & { id: string; projectId: string; status: string; order: number }
type MilestoneRow = Row & { projectId: string; status: string; date: string }

async function enrichProjects(projects: Row[]): Promise<Project[]> {
  if (projects.length === 0) return []
  const ids = projects.map((p) => p.id as string)
  const [tasks, phases, milestones] = await Promise.all([
    supabase.from('tasks').select('projectId, phaseId, status, dueDate').in('projectId', ids).then(unwrap<TaskRow[]>),
    supabase.from('phases').select('*').in('projectId', ids).order('order').then(unwrap<PhaseRow[]>),
    supabase.from('milestones').select('*').in('projectId', ids).then(unwrap<MilestoneRow[]>),
  ])
  const now = new Date()

  return projects.map((project) => {
    const pTasks = tasks.filter((t) => t.projectId === project.id)
    const stats = computeTaskStats(pTasks)

    const phaseRaw = phases.find((p) => p.projectId === project.id && p.status === 'Em andamento') ?? null
    const phaseTasks = phaseRaw ? pTasks.filter((t) => t.phaseId === phaseRaw.id) : []
    const currentPhase = phaseRaw
      ? { ...phaseRaw, ...computeTaskStats(phaseTasks), taskCount: phaseTasks.length }
      : null

    const nextRaw =
      milestones
        .filter((m) => m.projectId === project.id && m.status === 'Pendente')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0] ?? null
    const nextMilestone = nextRaw ? { ...nextRaw, overdue: isPast(nextRaw.date, now) } : null

    return {
      ...project,
      progress: stats.progress,
      taskTotal: stats.total,
      taskDone: stats.done,
      taskInProgress: stats.inProgress,
      taskOverdue: stats.overdue,
      currentPhase,
      nextMilestone,
    } as unknown as Project
  })
}

const enrichOne = async (row: Row) => (await enrichProjects([row]))[0]

export const projectsDb = {
  list: async (archived: boolean) =>
    enrichProjects(
      unwrap<Row[]>(
        await supabase.from('projects').select('*').eq('archived', archived).order('updatedAt', { ascending: false }),
      ),
    ),
  get: async (id: string) =>
    enrichOne(unwrap<Row>(await supabase.from('projects').select('*').eq('id', id).single())),
  create: async (data: Partial<Project>) =>
    enrichOne(
      unwrap<Row>(
        await supabase
          .from('projects')
          .insert(normalizeDates(pick(data, PROJECT_COLS), ['startDate', 'deadline']))
          .select()
          .single(),
      ),
    ),
  update: async (id: string, data: Partial<Project>) =>
    enrichOne(
      unwrap<Row>(
        await supabase
          .from('projects')
          .update(normalizeDates(pick(data, PROJECT_COLS), ['startDate', 'deadline']))
          .eq('id', id)
          .select()
          .single(),
      ),
    ),
  archive: async (id: string, archived: boolean) =>
    enrichOne(unwrap<Row>(await supabase.from('projects').update({ archived }).eq('id', id).select().single())),
}

// ---------------------------------------------------------------- Fases

const PHASE_COLS = ['projectId', 'name', 'description', 'deliverable', 'startDate', 'endDate', 'status'] as const

async function phasesWithProgress(phases: Row[]): Promise<Phase[]> {
  if (phases.length === 0) return []
  const ids = phases.map((p) => p.id as string)
  const tasks = unwrap<TaskRow[]>(
    await supabase.from('tasks').select('projectId, phaseId, status, dueDate').in('phaseId', ids),
  )
  return phases.map((phase) => {
    const stats = computeTaskStats(tasks.filter((t) => t.phaseId === phase.id))
    return { ...phase, progress: stats.progress, taskCount: stats.total } as unknown as Phase
  })
}

export const phasesDb = {
  list: async (projectId: string) =>
    phasesWithProgress(
      unwrap<Row[]>(await supabase.from('phases').select('*').eq('projectId', projectId).order('order')),
    ),
  create: async (data: Partial<Phase> & { projectId: string }) => {
    const last = unwrap<{ order: number }[]>(
      await supabase
        .from('phases')
        .select('order')
        .eq('projectId', data.projectId)
        .order('order', { ascending: false })
        .limit(1),
    )
    const row = unwrap<Row>(
      await supabase
        .from('phases')
        .insert({
          ...normalizeDates(pick(data, PHASE_COLS), ['startDate', 'endDate']),
          order: (last[0]?.order ?? -1) + 1,
        })
        .select()
        .single(),
    )
    return (await phasesWithProgress([row]))[0]
  },
  update: async (id: string, data: Partial<Phase>) => {
    const row = unwrap<Row>(
      await supabase
        .from('phases')
        .update(normalizeDates(pick(data, PHASE_COLS), ['startDate', 'endDate']))
        .eq('id', id)
        .select()
        .single(),
    )
    return (await phasesWithProgress([row]))[0]
  },
  remove: async (id: string) => {
    unwrap(await supabase.from('phases').delete().eq('id', id))
  },
  /** Cria várias fases de uma vez (usado pelo template), mantendo a ordem informada. */
  createMany: async (projectId: string, items: Partial<Phase>[]) => {
    const last = unwrap<{ order: number }[]>(
      await supabase
        .from('phases')
        .select('order')
        .eq('projectId', projectId)
        .order('order', { ascending: false })
        .limit(1),
    )
    const start = (last[0]?.order ?? -1) + 1
    const rows = items.map((item, i) => ({
      ...normalizeDates(pick({ ...item, projectId }, PHASE_COLS), ['startDate', 'endDate']),
      order: start + i,
    }))
    unwrap(await supabase.from('phases').insert(rows))
  },
  move: async (id: string, direction: 'up' | 'down') => {
    const phase = unwrap<PhaseRow>(await supabase.from('phases').select('*').eq('id', id).single())
    let query = supabase.from('phases').select('*').eq('projectId', phase.projectId)
    query = direction === 'up' ? query.lt('order', phase.order) : query.gt('order', phase.order)
    const neighbors = unwrap<PhaseRow[]>(await query.order('order', { ascending: direction === 'down' }).limit(1))
    const neighbor = neighbors[0]
    if (neighbor) {
      unwrap(await supabase.from('phases').update({ order: neighbor.order }).eq('id', phase.id))
      unwrap(await supabase.from('phases').update({ order: phase.order }).eq('id', neighbor.id))
    }
    return { ok: true }
  },
}

// ---------------------------------------------------------------- Tarefas

const TASK_COLS = ['projectId', 'phaseId', 'title', 'description', 'status', 'priority', 'dueDate'] as const
const TASK_SELECT = '*, subtasks(*)'

export interface TaskFilters {
  status?: string
  priority?: string
  phaseId?: string
}

export const tasksDb = {
  list: async (projectId: string, filters: TaskFilters = {}) => {
    let query = supabase.from('tasks').select(TASK_SELECT).eq('projectId', projectId)
    if (filters.status) query = query.eq('status', filters.status)
    if (filters.priority) query = query.eq('priority', filters.priority)
    if (filters.phaseId) query = query.eq('phaseId', filters.phaseId)
    return unwrap<Task[]>(
      await query.order('createdAt').order('createdAt', { referencedTable: 'subtasks' }),
    )
  },
  create: async (data: Partial<Task> & { projectId: string; title: string }) =>
    unwrap<Task>(
      await supabase
        .from('tasks')
        .insert(normalizeDates(pick(data, TASK_COLS), ['dueDate']))
        .select(TASK_SELECT)
        .single(),
    ),
  update: async (id: string, data: Partial<Task>) =>
    unwrap<Task>(
      await supabase
        .from('tasks')
        .update(normalizeDates(pick(data, TASK_COLS), ['dueDate']))
        .eq('id', id)
        .select(TASK_SELECT)
        .single(),
    ),
  remove: async (id: string) => {
    unwrap(await supabase.from('tasks').delete().eq('id', id))
  },
  createSubtask: async (taskId: string, title: string) =>
    unwrap<Subtask>(await supabase.from('subtasks').insert({ taskId, title }).select().single()),
  updateSubtask: async (id: string, data: Partial<Subtask>) =>
    unwrap<Subtask>(
      await supabase.from('subtasks').update(pick(data, ['title', 'completed'])).eq('id', id).select().single(),
    ),
  removeSubtask: async (id: string) => {
    unwrap(await supabase.from('subtasks').delete().eq('id', id))
  },
}

// ---------------------------------------------------------------- Milestones

const MILESTONE_COLS = ['projectId', 'name', 'date', 'status'] as const

export const milestonesDb = {
  list: async (projectId: string) => {
    const rows = unwrap<MilestoneRow[]>(
      await supabase.from('milestones').select('*').eq('projectId', projectId).order('date'),
    )
    const now = new Date()
    return rows.map((m) => ({ ...m, overdue: m.status === 'Pendente' && isPast(m.date, now) })) as unknown as Milestone[]
  },
  create: async (data: Partial<Milestone>) =>
    unwrap<Milestone>(
      await supabase.from('milestones').insert(normalizeDates(pick(data, MILESTONE_COLS), ['date'])).select().single(),
    ),
  update: async (id: string, data: Partial<Milestone>) =>
    unwrap<Milestone>(
      await supabase
        .from('milestones')
        .update(normalizeDates(pick(data, MILESTONE_COLS), ['date']))
        .eq('id', id)
        .select()
        .single(),
    ),
  remove: async (id: string) => {
    unwrap(await supabase.from('milestones').delete().eq('id', id))
  },
}

// ---------------------------------------------------------------- Decisões

const DECISION_COLS = ['projectId', 'title', 'decision', 'reason', 'date'] as const

export const decisionsDb = {
  list: async (projectId: string) =>
    unwrap<Decision[]>(
      await supabase.from('decisions').select('*').eq('projectId', projectId).order('date', { ascending: false }),
    ),
  create: async (data: Partial<Decision>) => {
    const row = normalizeDates(pick(data, DECISION_COLS), ['date'])
    if (!row.date) delete row.date // usa o default now() do banco
    return unwrap<Decision>(await supabase.from('decisions').insert(row).select().single())
  },
  update: async (id: string, data: Partial<Decision>) => {
    const row = normalizeDates(pick(data, DECISION_COLS), ['date'])
    if (!row.date) delete row.date
    return unwrap<Decision>(await supabase.from('decisions').update(row).eq('id', id).select().single())
  },
  remove: async (id: string) => {
    unwrap(await supabase.from('decisions').delete().eq('id', id))
  },
}

// ---------------------------------------------------------------- Dashboard

export async function getDashboard(): Promise<DashboardData> {
  const [projects, ideas, tasks] = await Promise.all([
    supabase.from('projects').select('id, name, status').eq('archived', false).then(unwrap<{ id: string; name: string; status: string }[]>),
    supabase.from('ideas').select('status').eq('archived', false).then(unwrap<{ status: string }[]>),
    supabase
      .from('tasks')
      .select('id, title, status, dueDate, projectId')
      .then(unwrap<{ id: string; title: string; status: string; dueDate: string | null; projectId: string }[]>),
  ])
  const now = new Date()
  const activeIds = new Map(projects.map((p) => [p.id, p.name]))

  const upcomingDeliveries = tasks
    .filter((t) => t.dueDate && t.status !== 'Concluído' && activeIds.has(t.projectId))
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5)
    .map((t) => ({
      id: t.id,
      title: t.title,
      dueDate: t.dueDate!,
      projectId: t.projectId,
      projectName: activeIds.get(t.projectId) ?? '',
      overdue: isPast(t.dueDate, now),
    }))

  return {
    activeProjects: projects.filter((p) => ['Planejamento', 'Em andamento', 'Pausado'].includes(p.status)).length,
    completedProjects: projects.filter((p) => p.status === 'Concluído').length,
    openIdeas: ideas.filter((i) => !['Convertida em projeto', 'Descartada'].includes(i.status)).length,
    overdueTasks: tasks.filter((t) => isPast(t.dueDate, now) && t.status !== 'Concluído').length,
    upcomingDeliveries,
  }
}
