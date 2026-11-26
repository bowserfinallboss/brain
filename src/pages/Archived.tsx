import { RotateCcw } from 'lucide-react'
import { useIdeas, useArchiveIdea } from '../api/ideas'
import { useProjects, useArchiveProject } from '../api/projects'
import { Card, PriorityBadge, StatusBadge, Button } from '../components/ui'
import { EmptyState } from '../components/EmptyState'

export function Archived() {
  const { data: ideas } = useIdeas(true)
  const { data: projects } = useProjects(true)
  const archiveIdea = useArchiveIdea()
  const archiveProject = useArchiveProject()

  const isEmpty = (ideas?.length ?? 0) === 0 && (projects?.length ?? 0) === 0

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Arquivados</h1>
        <p className="mt-1 text-sm text-slate-500">Ideias e projetos arquivados. Você pode restaurá-los quando quiser.</p>
      </div>

      {isEmpty && <EmptyState title="Nada arquivado" description="Itens arquivados aparecerão aqui." />}

      {(projects?.length ?? 0) > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-700">Projetos</h2>
          <div className="flex flex-col gap-2">
            {projects?.map((project) => (
              <Card key={project.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-800">{project.name}</p>
                  <StatusBadge status={project.status} />
                </div>
                <Button variant="secondary" onClick={() => archiveProject.mutate({ id: project.id, archived: false })}>
                  <RotateCcw size={14} /> Restaurar
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}

      {(ideas?.length ?? 0) > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-700">Ideias</h2>
          <div className="flex flex-col gap-2">
            {ideas?.map((idea) => (
              <Card key={idea.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-800">{idea.title}</p>
                  <PriorityBadge priority={idea.priority} />
                </div>
                <Button variant="secondary" onClick={() => archiveIdea.mutate({ id: idea.id, archived: false })}>
                  <RotateCcw size={14} /> Restaurar
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
