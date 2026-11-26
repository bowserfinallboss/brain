import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { parseDateOnly } from '../lib'

const router = Router()

const decisionInput = z.object({
  projectId: z.string(),
  title: z.string().min(1),
  decision: z.string().min(1),
  reason: z.string().nullable().optional(),
  date: z.string().optional(),
})

router.get('/', async (req, res) => {
  const projectId = req.query.projectId as string
  const decisions = await prisma.decision.findMany({ where: { projectId }, orderBy: { date: 'desc' } })
  res.json(decisions)
})

router.post('/', async (req, res) => {
  const data = decisionInput.parse(req.body)
  const decision = await prisma.decision.create({
    data: { ...data, date: data.date ? parseDateOnly(data.date) : new Date() },
  })
  res.status(201).json(decision)
})

router.patch('/:id', async (req, res) => {
  const data = decisionInput.partial().parse(req.body)
  const decision = await prisma.decision.update({
    where: { id: req.params.id },
    data: { ...data, date: data.date ? parseDateOnly(data.date) : undefined },
  })
  res.json(decision)
})

router.delete('/:id', async (req, res) => {
  await prisma.decision.delete({ where: { id: req.params.id } })
  res.status(204).end()
})

export default router
