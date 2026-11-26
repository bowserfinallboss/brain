import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjects } from '../../api/projects'
import { ProjectCard } from '../../components/ProjectCard'
import { Button } from '../../components/ui'
import { EmptyState } from '../../components/EmptyState'
import type { Project } from '../../../shared/types'
import { ProjectFormModal } from './ProjectFormModal'
import { PM } from '../../routes'

export function ProjectsPage() {
  const { data: projects, isLoading } = useProjects(false)
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Projetos</h1>
          <p className="mt-1 text-sm text-slate-500">Todos os projetos em andamento e planejados.</p>
        </div>
        <Button variant="primary" onClick={() => setCreating(true)}>
          <Plus size={16} /> Novo projeto
        </Button>
      </div>

      {!isLoading && projects?.length === 0 && (
        <EmptyState
          title="Você ainda não possui projetos."
          description="Comece criando um projeto ou transforme uma ideia em projeto."
          action={
            <Button variant="primary" onClick={() => setCreating(true)}>
              <Plus size={16} /> Novo projeto
            </Button>
          }
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects?.map((project: Project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      {creating && (
        <ProjectFormModal
          onClose={() => setCreating(false)}
          onCreated={(project) => navigate(`${PM}/projetos/${project.id}`)}
        />
      )}
    </div>
  )
}
