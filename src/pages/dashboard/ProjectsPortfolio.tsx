import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProjects } from '../../api/projects'
import { EmptyState } from '../../components/EmptyState'
import { ProjectCard } from '../../components/ProjectCard'
import { ProgressBar, SegmentedControl, Select } from '../../components/ui'
import { PRIORITIES, PROJECT_STATUSES, type Project } from '../../../shared/types'
import { PM } from '../../routes'

type Sort = 'recentes' | 'nome' | 'prazo' | 'progresso'
type DeadlineFilter = 'todos' | 'atrasados' | 'sem-prazo'

function isOverdue(project: Project) {
  return (
    !!project.deadline &&
    new Date(project.deadline) < new Date() &&
    !['Concluído', 'Cancelado'].includes(project.status)
  )
}

function sortProjects(list: Project[], sort: Sort) {
  const arr = [...list]
  if (sort === 'nome') return arr.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'progresso') return arr.sort((a, b) => b.progress - a.progress)
  if (sort === 'prazo')
    return arr.sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })
  return arr.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

export function ProjectsPortfolio({ view }: { view: 'cards' | 'status' }) {
  const { data: projects, isLoading } = useProjects(false)
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [deadlineFilter, setDeadlineFilter] = useState<DeadlineFilter>('todos')
  const [sort, setSort] = useState<Sort>('recentes')

  const filtered = useMemo(() => {
    let list = projects ?? []
    if (view === 'cards' && status) list = list.filter((p) => p.status === status)
    if (priority) list = list.filter((p) => p.priority === priority)
    if (deadlineFilter === 'atrasados') list = list.filter(isOverdue)
    if (deadlineFilter === 'sem-prazo') list = list.filter((p) => !p.deadline)
    return sortProjects(list, sort)
  }, [projects, view, status, priority, deadlineFilter, sort])

  if (!isLoading && (projects?.length ?? 0) === 0) {
    return (
      <EmptyState
        title="Você ainda não possui projetos."
        description="Comece criando um projeto ou transforme uma ideia em projeto."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {view === 'cards' && (
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
            <option value="">Todos os status</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        )}
        <Select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-auto">
          <option value="">Todas as prioridades</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </Select>
        <SegmentedControl
          value={deadlineFilter}
          onChange={setDeadlineFilter}
          options={[
            { value: 'todos', label: 'Todos' },
            { value: 'atrasados', label: 'Atrasados' },
            { value: 'sem-prazo', label: 'Sem prazo' },
          ]}
        />
        <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="ml-auto w-auto">
          <option value="recentes">Mais recentes</option>
          <option value="nome">Nome (A-Z)</option>
          <option value="prazo">Prazo mais próximo</option>
          <option value="progresso">Maior progresso</option>
        </Select>
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-slate-400">Nenhum projeto encontrado com esses filtros.</p>
      )}

      {view === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {PROJECT_STATUSES.map((s) => {
            const items = filtered.filter((p) => p.status === s)
            return (
              <div key={s} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {s} <span className="text-slate-400">({items.length})</span>
                </h3>
                {items.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {items.map((project) => (
                      <CompactProjectCard key={project.id} project={project} />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function CompactProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`${PM}/projetos/${project.id}`}
      className="block rounded-lg border border-slate-200 bg-white p-3 transition-shadow hover:shadow-sm"
    >
      <p className="truncate text-sm font-medium text-slate-800">{project.name}</p>
      <div className="mt-2">
        <ProgressBar value={project.progress} />
      </div>
      <p className="mt-1.5 text-xs text-slate-400">
        {project.deadline ? format(new Date(project.deadline), 'd MMM yyyy', { locale: ptBR }) : 'Sem prazo'}
      </p>
    </Link>
  )
}
