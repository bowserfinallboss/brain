import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { enrichProject, toDate } from '../lib'
import { PRIORITIES, PROJECT_STATUSES } from '../../shared/types'

const router = Router()

const projectInput = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  startDate: z.string().nullable().optional(),
  deadline: z.string().nullable().optional(),
  ideaId: z.string().nullable().optional(),
  canvasProblem: z.string().nullable().optional(),
  canvasAudience: z.string().nullable().optional(),
  canvasObjective: z.string().nullable().optional(),
  canvasHypothesis: z.string().nullable().optional(),
  canvasExpectedResult: z.string().nullable().optional(),
  canvasScope: z.string().nullable().optional(),
  canvasOutOfScope: z.string().nullable().optional(),
  canvasRisks: z.string().nullable().optional(),
})

function normalize<T extends { startDate?: string | null; deadline?: string | null }>(data: T) {
  return {
    ...data,
    startDate: toDate(data.startDate),
    deadline: toDate(data.deadline),
  }
}

router.get('/', async (req, res) => {
  const archived = req.query.archived === 'true'
  const projects = await prisma.project.findMany({ where: { archived }, orderBy: { updatedAt: 'desc' } })
  res.json(await Promise.all(projects.map(enrichProject)))
})

router.get('/:id', async (req, res) => {
  const project = await prisma.project.findUniqueOrThrow({ where: { id: req.params.id } })
  res.json(await enrichProject(project))
})

router.post('/', async (req, res) => {
  const data = normalize(projectInput.parse(req.body))
  const project = await prisma.project.create({ data })
  res.status(201).json(await enrichProject(project))
})

router.patch('/:id', async (req, res) => {
  const data = normalize(projectInput.partial().parse(req.body))
  const project = await prisma.project.update({ where: { id: req.params.id }, data })
  res.json(await enrichProject(project))
})

router.patch('/:id/archive', async (req, res) => {
  const { archived } = z.object({ archived: z.boolean() }).parse(req.body)
  const project = await prisma.project.update({ where: { id: req.params.id }, data: { archived } })
  res.json(await enrichProject(project))
})

export default router
