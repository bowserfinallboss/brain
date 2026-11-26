import { Archive, Pencil } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import { useArchiveProject, useProject } from '../../api/projects'
import { Button, PriorityBadge, ProgressBar, StatusBadge } from '../../components/ui'
import { ConfirmDialog } from '../../components/Modal'
import { ProjectFormModal } from './ProjectFormModal'
import { PM } from '../../routes'

const TABS = [
  { to: '', label: 'Visão Geral', end: true },
  { to: 'canvas', label: 'Canvas' },
  { to: 'roadmap', label: 'Roadmap' },
  { to: 'backlog', label: 'Backlog' },
  { to: 'board', label: 'Board' },
  { to: 'milestones', label: 'Milestones' },
  { to: 'decisoes', label: 'Decisões' },
]

export function ProjectDetailLayout() {
  const { projectId } = useParams()
  const { data: project, isLoading } = useProject(projectId)
  const [editing, setEditing] = useState(false)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const archiveProject = useArchiveProject()
  const navigate = useNavigate()

  if (isLoading || !project) {
    return <p className="text-sm text-slate-400">Carregando projeto...</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-slate-900">{project.name}</h1>
            <StatusBadge status={project.status} />
            <PriorityBadge priority={project.priority} />
          </div>
          {project.description && <p className="max-w-xl text-sm text-slate-500">{project.description}</p>}
          <div className="max-w-xs">
            <ProgressBar value={project.progress} />
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setConfirmArchive(true)}>
            <Archive size={14} /> Arquivar
          </Button>
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Pencil size={14} /> Editar
          </Button>
        </div>
      </div>

      <div className="flex gap-1 border-b border-slate-200">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `-mb-px border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>

      <Outlet context={{ project }} />

      {editing && <ProjectFormModal project={project} onClose={() => setEditing(false)} />}

      {confirmArchive && (
        <ConfirmDialog
          title="Arquivar projeto"
          message={`Arquivar "${project.name}"? Você pode restaurá-lo a qualquer momento em Arquivados.`}
          confirmLabel="Arquivar"
          onCancel={() => setConfirmArchive(false)}
          onConfirm={() => {
            archiveProject.mutate({ id: project.id, archived: true })
            setConfirmArchive(false)
            navigate(`${PM}/projetos`)
          }}
        />
      )}
    </div>
  )
}
