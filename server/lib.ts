import { prisma } from './db'

// Inputs are plain "YYYY-MM-DD" strings from <input type="date">. Parsing them with
// `new Date(str)` treats them as UTC midnight, which then displays as the previous day
// in timezones behind UTC. Building the Date from local components avoids that shift.
export function parseDateOnly(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function toDate(value: string | null | undefined): Date | null | undefined {
  if (value === undefined) return undefined
  if (value === null || value === '') return null
  return parseDateOnly(value)
}

export function computeTaskStats(tasks: { status: string; dueDate: Date | null }[]) {
  const total = tasks.length
  const done = tasks.filter((t) => t.status === 'Concluído').length
  const inProgress = tasks.filter((t) => t.status === 'Em andamento').length
  const now = new Date()
  const overdue = tasks.filter((t) => t.dueDate && t.dueDate < now && t.status !== 'Concluído').length
  const progress = total === 0 ? 0 : Math.round((done / total) * 100)
  return { total, done, inProgress, overdue, progress }
}

export async function enrichProject<T extends { id: string }>(project: T) {
  const [tasks, phases, milestones] = await Promise.all([
    prisma.task.findMany({ where: { projectId: project.id } }),
    prisma.phase.findMany({ where: { projectId: project.id }, orderBy: { order: 'asc' } }),
    prisma.milestone.findMany({ where: { projectId: project.id } }),
  ])

  const stats = computeTaskStats(tasks)
  const now = new Date()

  const currentPhaseRaw = phases.find((p) => p.status === 'Em andamento') ?? null
  const currentPhase = currentPhaseRaw
    ? {
        ...currentPhaseRaw,
        ...computeTaskStats(tasks.filter((t) => t.phaseId === currentPhaseRaw.id)),
        taskCount: tasks.filter((t) => t.phaseId === currentPhaseRaw.id).length,
      }
    : null

  const nextMilestoneRaw =
    milestones
      .filter((m) => m.status === 'Pendente')
      .sort((a, b) => a.date.getTime() - b.date.getTime())[0] ?? null
  const nextMilestone = nextMilestoneRaw
    ? { ...nextMilestoneRaw, overdue: nextMilestoneRaw.date < now }
    : null

  return {
    ...project,
    progress: stats.progress,
    taskTotal: stats.total,
    taskDone: stats.done,
    taskInProgress: stats.inProgress,
    taskOverdue: stats.overdue,
    currentPhase,
    nextMilestone,
  }
}
