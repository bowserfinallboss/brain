import { Archive, ArrowRightCircle, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useArchiveIdea, useConvertIdea, useDeleteIdea, useIdeas } from '../../api/ideas'
import { Card, PriorityBadge, StatusBadge, Button } from '../../components/ui'
import { ConfirmDialog } from '../../components/Modal'
import { EmptyState } from '../../components/EmptyState'
import type { Idea } from '../../../shared/types'
import { IdeaFormModal } from './IdeaFormModal'
import { PM } from '../../routes'

export function IdeasPage() {
  const { data: ideas, isLoading } = useIdeas(false)
  const archiveIdea = useArchiveIdea()
  const deleteIdea = useDeleteIdea()
  const convertIdea = useConvertIdea()
  const navigate = useNavigate()

  const [editing, setEditing] = useState<Idea | 'new' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Idea | null>(null)

  function handleConvert(idea: Idea) {
    convertIdea.mutate(idea.id, {
      onSuccess: (project) => navigate(`${PM}/projetos/${(project as { id: string }).id}`),
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Ideias</h1>
          <p className="mt-1 text-sm text-slate-500">Registre e amadureça ideias antes de virarem projetos.</p>
        </div>
        <Button variant="primary" onClick={() => setEditing('new')}>
          <Plus size={16} /> Nova ideia
        </Button>
      </div>

      {!isLoading && ideas?.length === 0 && (
        <EmptyState
          title="Alguma ideia na cabeça?"
          description="Registre agora e organize depois."
          action={
            <Button variant="primary" onClick={() => setEditing('new')}>
              <Plus size={16} /> Nova ideia
            </Button>
          }
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ideas?.map((idea) => (
          <Card key={idea.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-800">{idea.title}</h3>
              <div className="flex gap-1.5">
                <PriorityBadge priority={idea.priority} />
                <StatusBadge status={idea.status} />
              </div>
            </div>
            {idea.summary && <p className="line-clamp-3 text-sm text-slate-500">{idea.summary}</p>}
            <div className="mt-1 flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex gap-1">
                <Button variant="ghost" onClick={() => setEditing(idea)}>
                  <Pencil size={14} /> Editar
                </Button>
                <Button variant="ghost" onClick={() => archiveIdea.mutate({ id: idea.id, archived: true })}>
                  <Archive size={14} />
                </Button>
                <Button variant="ghost" onClick={() => setConfirmDelete(idea)}>
                  <Trash2 size={14} />
                </Button>
              </div>
              {idea.status !== 'Convertida em projeto' && (
                <Button variant="secondary" onClick={() => handleConvert(idea)}>
                  <ArrowRightCircle size={14} /> Transformar em projeto
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <IdeaFormModal idea={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Excluir ideia"
          message={`Tem certeza que deseja excluir "${confirmDelete.title}"? Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => {
            deleteIdea.mutate(confirmDelete.id)
            setConfirmDelete(null)
          }}
        />
      )}
    </div>
  )
}
