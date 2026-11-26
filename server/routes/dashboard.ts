import { Router } from 'express'
import { prisma } from '../db'

const router = Router()

router.get('/', async (_req, res) => {
  const [projects, ideas, tasks, milestones] = await Promise.all([
    prisma.project.findMany({ where: { archived: false } }),
    prisma.idea.findMany({ where: { archived: false } }),
    prisma.task.findMany(),
    prisma.milestone.findMany({ where: { status: 'Pendente' }, include: { project: true } }),
  ])

  const activeProjects = projects.filter((p) =>
    ['Planejamento', 'Em andamento', 'Pausado'].includes(p.status),
  ).length
  const completedProjects = projects.filter((p) => p.status === 'Concluído').length
  const openIdeas = ideas.filter((i) => !['Convertida em projeto', 'Descartada'].includes(i.status)).length
  const now = new Date()
  const overdueTasks = tasks.filter((t) => t.dueDate && t.dueDate < now && t.status !== 'Concluído').length

  const upcomingMilestones = [...milestones]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 5)
    .map((m) => ({ ...m, overdue: m.date < now, projectName: m.project.name }))

  res.json({ activeProjects, openIdeas, completedProjects, overdueTasks, upcomingMilestones })
})

export default router
