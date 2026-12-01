import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useCreatePhasesFromTemplate } from '../../../api/phases'
import { Button, Input, Textarea } from '../../../components/ui'
import { Modal } from '../../../components/Modal'
import { DEFAULT_PHASE_TEMPLATE } from '../../../../shared/types'

type Draft = { name: string; description: string; deliverable: string }

/** Permite ajustar o template padrão antes de criar as fases. */
export function PhaseTemplateModal({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const [rows, setRows] = useState<Draft[]>(DEFAULT_PHASE_TEMPLATE.map((p) => ({ ...p })))
  const create = useCreatePhasesFromTemplate()

  const update = (i: number, patch: Partial<Draft>) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)))

  const valid = rows.filter((r) => r.name.trim())

  return (
    <Modal title="Editar template de fases" onClose={onClose} wide>
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500">Ajuste, remova ou adicione etapas antes de criar o roadmap.</p>
        {rows.map((row, i) => (
          <div key={i} className="flex gap-3 rounded-xl border border-slate-200 p-3">
            <span className="mt-2 w-6 shrink-0 text-xs font-semibold text-slate-400">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-1 flex-col gap-2">
              <Input value={row.name} onChange={(e) => update(i, { name: e.target.value })} placeholder="Nome da etapa" />
              <Textarea
                value={row.description}
                onChange={(e) => update(i, { description: e.target.value })}
                rows={2}
                placeholder="Atividade"
              />
              <Input
                value={row.deliverable}
                onChange={(e) => update(i, { deliverable: e.target.value })}
                placeholder="Entregável"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              className="self-start"
              onClick={() => setRows((prev) => prev.filter((_, idx) => idx !== i))}
              aria-label="Remover etapa"
            >
              <Trash2 size={14} />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          onClick={() => setRows((prev) => [...prev, { name: '', description: '', deliverable: '' }])}
        >
          <Plus size={14} /> Adicionar etapa
        </Button>
        {create.error && <p className="text-sm text-red-600">{create.error.message}</p>}
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={create.isPending || valid.length === 0}
            onClick={() => create.mutate({ projectId, phases: valid }, { onSuccess: onClose })}
          >
            Criar {valid.length} {valid.length === 1 ? 'fase' : 'fases'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
