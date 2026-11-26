import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDeleteMilestone, useMilestones, useUpdateMilestone } from '../../../api/milestones'
import { Badge, Button, Card } from '../../../components/ui'
import { ConfirmDialog } from '../../../components/Modal'
import { EmptyState } from '../../../components/EmptyState'
import type { Milestone } from '../../../../shared/types'
import { useProjectOutletContext } from '../useProjectContext'
import { MilestoneFormModal } from './MilestoneFormModal'

export function Milestones() {
  const { project } = useProjectOutletContext()
  const { data: milestones, isLoading } = useMilestones(project.id)
  const update = useUpdateMilestone()
  const deleteMilestone = useDeleteMilestone()
  const [editing, setEditing] = useState<Milestone | 'new' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Milestone | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button variant="primary" onClick={() => setEditing('new')}>
          <Plus size={16} /> Novo milestone
        </Button>
      </div>

      {!isLoading && milestones?.length === 0 && (
        <EmptyState
          title="Nenhum milestone criado."
          description="Registre as entregas importantes deste projeto."
          action={
            <Button variant="primary" onClick={() => setEditing('new')}>
              <Plus size={16} /> Novo milestone
            </Button>
          }
        />
      )}

      <div className="flex flex-col gap-2">
        {milestones?.map((m) => (
          <Card key={m.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={m.status === 'Concluído'}
                onChange={(e) =>
                  update.mutate({ id: m.id, data: { status: e.target.checked ? 'Concluído' : 'Pendente' } })
                }
                className="h-4 w-4 rounded border-slate-300"
              />
              <div>
                <p className="text-sm font-medium text-slate-800">{m.name}</p>
                <p className="text-xs text-slate-500">
                  {format(new Date(m.date), "d 'de' MMM, yyyy", { locale: ptBR })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {m.overdue && <Badge tone="red">Atrasado</Badge>}
              <Button variant="ghost" onClick={() => setEditing(m)}>
                <Pencil size={14} />
              </Button>
              <Button variant="ghost" onClick={() => setConfirmDelete(m)}>
                <Trash2 size={14} />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <MilestoneFormModal
          projectId={project.id}
          milestone={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Excluir milestone"
          message={`Excluir "${confirmDelete.name}"?`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => {
            deleteMilestone.mutate(confirmDelete.id)
            setConfirmDelete(null)
          }}
        />
      )}
    </div>
  )
}
