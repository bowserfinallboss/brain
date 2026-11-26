import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { IDEA_STATUSES, PRIORITIES } from '../../shared/types'

const router = Router()

const ideaInput = z.object({
  title: z.string().min(1),
  summary: z.string().nullable().optional(),
  problem: z.string().nullable().optional(),
  hypothesis: z.string().nullable().optional(),
  objective: z.string().nullable().optional(),
  expectedResult: z.string().nullable().optional(),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(IDEA_STATUSES).optional(),
})

router.get('/', async (req, res) => {
  const archived = req.query.archived === 'true'
  const ideas = await prisma.idea.findMany({ where: { archived }, orderBy: { createdAt: 'desc' } })
  res.json(ideas)
})

router.get('/:id', async (req, res) => {
  const idea = await prisma.idea.findUniqueOrThrow({ where: { id: req.params.id } })
  res.json(idea)
})

router.post('/', async (req, res) => {
  const data = ideaInput.parse(req.body)
  const idea = await prisma.idea.create({ data })
  res.status(201).json(idea)
})

router.patch('/:id', async (req, res) => {
  const data = ideaInput.partial().parse(req.body)
  const idea = await prisma.idea.update({ where: { id: req.params.id }, data })
  res.json(idea)
})

router.patch('/:id/archive', async (req, res) => {
  const { archived } = z.object({ archived: z.boolean() }).parse(req.body)
  const idea = await prisma.idea.update({ where: { id: req.params.id }, data: { archived } })
  res.json(idea)
})

router.delete('/:id', async (req, res) => {
  await prisma.idea.delete({ where: { id: req.params.id } })
  res.status(204).end()
})

router.post('/:id/convert', async (req, res) => {
  const idea = await prisma.idea.findUniqueOrThrow({ where: { id: req.params.id } })

  const project = await prisma.project.create({
    data: {
      name: idea.title,
      description: idea.summary,
      ideaId: idea.id,
      priority: idea.priority,
      canvasProblem: idea.problem,
      canvasObjective: idea.objective,
      canvasHypothesis: idea.hypothesis,
      canvasExpectedResult: idea.expectedResult,
    },
  })

  await prisma.idea.update({
    where: { id: idea.id },
    data: { status: 'Convertida em projeto', convertedProjectId: project.id },
  })

  res.status(201).json(project)
})

export default router
