import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Link } from 'react-router-dom'
import type { Project } from '../../shared/types'
import { Card, ProgressBar, StatusBadge } from './ui'
import { PM } from '../routes'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link to={`${PM}/projetos/${project.id}`}>
      <Card className="flex flex-col gap-3 transition-shadow hover:shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-800">{project.name}</h3>
          <StatusBadge status={project.status} />
        </div>
        <ProgressBar value={project.progress} />
        <p className="text-xs text-slate-500">
          {project.deadline
            ? `Prazo: ${format(new Date(project.deadline), "d 'de' MMM, yyyy", { locale: ptBR })}`
            : 'Sem prazo definido'}
        </p>
      </Card>
    </Link>
  )
}
