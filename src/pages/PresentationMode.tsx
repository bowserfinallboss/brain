import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProjects } from '../api/projects'
import { ProgressBar, SegmentedControl, StatusBadge } from '../components/ui'
import { PROJECT_STATUSES, type Project } from '../../shared/types'
import { PM } from '../routes'

export function PresentationMode() {
  const { data: projects } = useProjects(false)
  const [view, setView] = useState<'cards' | 'status'>('cards')
  const list = projects ?? []

  return (
    <div className="min-h-screen bg-white px-10 py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Portfólio de Projetos</h1>
            <p className="mt-1 text-sm text-slate-500">
              {format(new Date(), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <SegmentedControl
              value={view}
              onChange={setView}
              options={[
                { value: 'cards', label: 'Cards' },
                { value: 'status', label: 'Status' },
              ]}
            />
            <Link
              to={PM}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <ArrowLeft size={16} /> Sair
            </Link>
          </div>
        </div>

        {view === 'cards' ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((project) => (
              <PresentationCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {PROJECT_STATUSES.map((status) => {
              const items = list.filter((p) => p.status === status)
              return (
                <div key={status} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {status} <span className="text-slate-400">({items.length})</span>
                  </h3>
                  {items.length > 0 && (
                    <div className="flex flex-col gap-2">
                      {items.map((project) => (
                        <PresentationCard key={project.id} project={project} compact />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function PresentationCard({ project, compact = false }: { project: Project; compact?: boolean }) {
  return (
    <div className={`rounded-lg border border-slate-200 bg-white ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="truncate text-sm font-medium text-slate-800">{project.name}</p>
        {!compact && <StatusBadge status={project.status} />}
      </div>
      <div className="mt-2">
        <ProgressBar value={project.progress} />
      </div>
      <p className="mt-2 truncate text-xs text-slate-500">
        {project.currentPhase ? project.currentPhase.name : 'Sem fase atual'}
      </p>
      <p className="mt-0.5 text-xs text-slate-400">
        {project.deadline
          ? `Prazo: ${format(new Date(project.deadline), 'd MMM yyyy', { locale: ptBR })}`
          : 'Sem prazo'}
      </p>
    </div>
  )
}
