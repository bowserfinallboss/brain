import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db'
import { toDate } from '../lib'
import { PRIORITIES, TASK_STATUSES } from '../../shared/types'

const router = Router()

const taskInput = z.object({
  projectId: z.string(),
  phaseId: z.string().nullable().optional(),
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  dueDate: z.string().nullable().optional(),
})

function normalize<T extends { dueDate?: string | null }>(data: T) {
  return { ...data, dueDate: toDate(data.dueDate) }
}

router.get('/', async (req, res) => {
  const { projectId, status, priority, phaseId } = req.query as Record<string, string | undefined>
  const tasks = await prisma.task.findMany({
    where: {
      projectId,
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(phaseId ? { phaseId } : {}),
    },
    include: { subtasks: true },
    orderBy: { createdAt: 'asc' },
  })
  res.json(tasks)
})

router.post('/', async (req, res) => {
  const data = normalize(taskInput.parse(req.body))
  const task = await prisma.task.create({ data, include: { subtasks: true } })
  res.status(201).json(task)
})

router.patch('/:id', async (req, res) => {
  const data = normalize(taskInput.partial().parse(req.body))
  const task = await prisma.task.update({ where: { id: req.params.id }, data, include: { subtasks: true } })
  res.json(task)
})

router.delete('/:id', async (req, res) => {
  await prisma.task.delete({ where: { id: req.params.id } })
  res.status(204).end()
})

router.post('/:id/subtasks', async (req, res) => {
  const { title } = z.object({ title: z.string().min(1) }).parse(req.body)
  const subtask = await prisma.subtask.create({ data: { taskId: req.params.id, title } })
  res.status(201).json(subtask)
})

router.patch('/subtasks/:subtaskId', async (req, res) => {
  const data = z.object({ title: z.string().min(1).optional(), completed: z.boolean().optional() }).parse(req.body)
  const subtask = await prisma.subtask.update({ where: { id: req.params.subtaskId }, data })
  res.json(subtask)
})

router.delete('/subtasks/:subtaskId', async (req, res) => {
  await prisma.subtask.delete({ where: { id: req.params.subtaskId } })
  res.status(204).end()
})

export default router
