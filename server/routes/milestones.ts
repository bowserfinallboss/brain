import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { parseDateOnly } from '../lib'
import { MILESTONE_STATUSES } from '../../shared/types'

const router = Router()

const milestoneInput = z.object({
  projectId: z.string(),
  name: z.string().min(1),
  date: z.string(),
  status: z.enum(MILESTONE_STATUSES).optional(),
})

router.get('/', async (req, res) => {
  const projectId = req.query.projectId as string
  const milestones = await prisma.milestone.findMany({ where: { projectId }, orderBy: { date: 'asc' } })
  const now = new Date()
  res.json(milestones.map((m) => ({ ...m, overdue: m.status === 'Pendente' && m.date < now })))
})

router.post('/', async (req, res) => {
  const data = milestoneInput.parse(req.body)
  const milestone = await prisma.milestone.create({ data: { ...data, date: parseDateOnly(data.date) } })
  res.status(201).json(milestone)
})

router.patch('/:id', async (req, res) => {
  const data = milestoneInput.partial().parse(req.body)
  const milestone = await prisma.milestone.update({
    where: { id: req.params.id },
    data: { ...data, date: data.date ? parseDateOnly(data.date) : undefined },
  })
  res.json(milestone)
})

router.delete('/:id', async (req, res) => {
  await prisma.milestone.delete({ where: { id: req.params.id } })
  res.status(204).end()
})

export default router
