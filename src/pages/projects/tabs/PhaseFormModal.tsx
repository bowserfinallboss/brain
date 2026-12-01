import { useState } from 'react'
import { useCreatePhase, useUpdatePhase } from '../../../api/phases'
import { Button, Field, Input, Select, Textarea } from '../../../components/ui'
import { Modal } from '../../../components/Modal'
import { PHASE_STATUSES, type Phase } from '../../../../shared/types'

function toDateInput(value: string | null | undefined) {
  return value ? value.slice(0, 10) : ''
}

export function PhaseFormModal({
  projectId,
  phase,
  onClose,
}: {
  projectId: string
  phase?: Phase
  onClose: () => void
}) {
  const [name, setName] = useState(phase?.name ?? '')
  const [description, setDescription] = useState(phase?.description ?? '')
  const [deliverable, setDeliverable] = useState(phase?.deliverable ?? '')
  const [startDate, setStartDate] = useState(toDateInput(phase?.startDate))
  const [endDate, setEndDate] = useState(toDateInput(phase?.endDate))
  const [status, setStatus] = useState(phase?.status ?? 'Não iniciada')

  const create = useCreatePhase()
  const update = useUpdatePhase()
  const saving = create.isPending || update.isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const data = { name, description, deliverable, startDate: startDate || null, endDate: endDate || null, status }
    if (phase) {
      update.mutate({ id: phase.id, data }, { onSuccess: onClose })
    } else {
      create.mutate({ ...data, projectId }, { onSuccess: onClose })
    }
  }

  return (
    <Modal title={phase ? 'Editar fase' : 'Nova fase'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Nome">
          <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder="Ex: Discovery" />
        </Field>
        <Field label="Atividade">
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </Field>
        <Field label="Entregável">
          <Input value={deliverable} onChange={(e) => setDeliverable(e.target.value)} placeholder="Ex: Requisitos e escopo" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Data inicial">
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </Field>
          <Field label="Data final">
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </Field>
        </div>
        <Field label="Status">
          <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            {PHASE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={saving || !name.trim()}>
            {phase ? 'Salvar' : 'Criar fase'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
