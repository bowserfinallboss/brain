import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import { ZodError } from 'zod'
import decisionsRouter from './routes/decisions'
import ideasRouter from './routes/ideas'
import milestonesRouter from './routes/milestones'
import phasesRouter from './routes/phases'
import projectsRouter from './routes/projects'
import tasksRouter from './routes/tasks'
import dashboardRouter from './routes/dashboard'

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/ideas', ideasRouter)
app.use('/api/projects', projectsRouter)
app.use('/api/phases', phasesRouter)
app.use('/api/tasks', tasksRouter)
app.use('/api/milestones', milestonesRouter)
app.use('/api/decisions', decisionsRouter)
app.use('/api/dashboard', dashboardRouter)

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: err.issues.map((i) => i.message).join(', ') })
    return
  }
  const prismaError = err as { code?: string }
  if (prismaError.code === 'P2025') {
    res.status(404).json({ error: 'Registro não encontrado' })
    return
  }
  console.error(err)
  res.status(500).json({ error: 'Erro interno do servidor' })
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`API local rodando em http://localhost:${PORT}`)
})
