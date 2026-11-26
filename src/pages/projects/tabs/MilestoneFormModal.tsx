import { useState } from 'react'
import { useCreateMilestone, useUpdateMilestone } from '../../../api/milestones'
import { Button, Field, Input, Select } from '../../../components/ui'
import { Modal } from '../../../components/Modal'
import { MILESTONE_STATUSES, type Milestone } from '../../../../shared/types'

export function MilestoneFormModal({
  projectId,
  milestone,
  onClose,
}: {
  projectId: string
  milestone?: Milestone
  onClose: () => void
}) {
  const [name, setName] = useState(milestone?.name ?? '')
  const [date, setDate] = useState(milestone ? milestone.date.slice(0, 10) : '')
  const [status, setStatus] = useState(milestone?.status ?? 'Pendente')

  const create = useCreateMilestone()
  const update = useUpdateMilestone()
  const saving = create.isPending || update.isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !date) return
    if (milestone) {
      update.mutate({ id: milestone.id, data: { name, date, status } }, { onSuccess: onClose })
    } else {
      create.mutate({ projectId, name, date, status }, { onSuccess: onClose })
    }
  }

  return (
    <Modal title={milestone ? 'Editar milestone' : 'Novo milestone'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Nome">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder="Ex: MVP pronto"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Data">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              {MILESTONE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={saving || !name.trim() || !date}>
            {milestone ? 'Salvar' : 'Criar milestone'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
