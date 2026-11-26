import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDecisions, useDeleteDecision } from '../../../api/decisions'
import { Button, Card } from '../../../components/ui'
import { ConfirmDialog } from '../../../components/Modal'
import { EmptyState } from '../../../components/EmptyState'
import type { Decision } from '../../../../shared/types'
import { useProjectOutletContext } from '../useProjectContext'
import { DecisionFormModal } from './DecisionFormModal'

export function Decisions() {
  const { project } = useProjectOutletContext()
  const { data: decisions, isLoading } = useDecisions(project.id)
  const deleteDecision = useDeleteDecision()
  const [editing, setEditing] = useState<Decision | 'new' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Decision | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button variant="primary" onClick={() => setEditing('new')}>
          <Plus size={16} /> Registrar decisão
        </Button>
      </div>

      {!isLoading && decisions?.length === 0 && (
        <EmptyState
          title="Nenhuma decisão registrada."
          description="Registre decisões importantes tomadas ao longo do projeto."
          action={
            <Button variant="primary" onClick={() => setEditing('new')}>
              <Plus size={16} /> Registrar decisão
            </Button>
          }
        />
      )}

      <div className="flex flex-col gap-3">
        {decisions?.map((d) => (
          <Card key={d.id} className="flex flex-col gap-1.5">
            <div className="flex items-start justify-between">
              <h3 className="text-sm font-semibold text-slate-800">{d.title}</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  {format(new Date(d.date), "d 'de' MMM, yyyy", { locale: ptBR })}
                </span>
                <Button variant="ghost" onClick={() => setEditing(d)}>
                  <Pencil size={14} />
                </Button>
                <Button variant="ghost" onClick={() => setConfirmDelete(d)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-500">Decisão: </span>
              {d.decision}
            </p>
            {d.reason && (
              <p className="text-sm text-slate-600">
                <span className="font-medium text-slate-500">Motivo: </span>
                {d.reason}
              </p>
            )}
          </Card>
        ))}
      </div>

      {editing && (
        <DecisionFormModal
          projectId={project.id}
          decision={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Excluir decisão"
          message={`Excluir "${confirmDelete.title}"?`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => {
            deleteDecision.mutate(confirmDelete.id)
            setConfirmDelete(null)
          }}
        />
      )}
    </div>
  )
}
