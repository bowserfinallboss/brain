import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { computeTaskStats, toDate } from '../lib'
import { PHASE_STATUSES } from '../../shared/types'

const router = Router()

const phaseInput = z.object({
  projectId: z.string(),
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  status: z.enum(PHASE_STATUSES).optional(),
})

function normalize<T extends { startDate?: string | null; endDate?: string | null }>(data: T) {
  return { ...data, startDate: toDate(data.startDate), endDate: toDate(data.endDate) }
}

async function withProgress<T extends { id: string }>(phase: T) {
  const tasks = await prisma.task.findMany({ where: { phaseId: phase.id } })
  const stats = computeTaskStats(tasks)
  return { ...phase, progress: stats.progress, taskCount: stats.total }
}

router.get('/', async (req, res) => {
  const projectId = req.query.projectId as string
  const phases = await prisma.phase.findMany({ where: { projectId }, orderBy: { order: 'asc' } })
  res.json(await Promise.all(phases.map(withProgress)))
})

router.post('/', async (req, res) => {
  const data = normalize(phaseInput.parse(req.body))
  const max = await prisma.phase.aggregate({ where: { projectId: data.projectId }, _max: { order: true } })
  const phase = await prisma.phase.create({ data: { ...data, order: (max._max.order ?? -1) + 1 } })
  res.status(201).json(await withProgress(phase))
})

router.patch('/:id', async (req, res) => {
  const data = normalize(phaseInput.partial().parse(req.body))
  const phase = await prisma.phase.update({ where: { id: req.params.id }, data })
  res.json(await withProgress(phase))
})

router.delete('/:id', async (req, res) => {
  await prisma.phase.delete({ where: { id: req.params.id } })
  res.status(204).end()
})

router.post('/:id/move', async (req, res) => {
  const { direction } = z.object({ direction: z.enum(['up', 'down']) }).parse(req.body)
  const phase = await prisma.phase.findUniqueOrThrow({ where: { id: req.params.id } })

  const neighbor = await prisma.phase.findFirst({
    where: {
      projectId: phase.projectId,
      order: direction === 'up' ? { lt: phase.order } : { gt: phase.order },
    },
    orderBy: { order: direction === 'up' ? 'desc' : 'asc' },
  })

  if (neighbor) {
    await prisma.$transaction([
      prisma.phase.update({ where: { id: phase.id }, data: { order: neighbor.order } }),
      prisma.phase.update({ where: { id: neighbor.id }, data: { order: phase.order } }),
    ])
  }

  res.json({ ok: true })
})

export default router
