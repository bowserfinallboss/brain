import { useState } from 'react'
import { useCreateDecision, useUpdateDecision } from '../../../api/decisions'
import { Button, Field, Input, Textarea } from '../../../components/ui'
import { Modal } from '../../../components/Modal'
import type { Decision } from '../../../../shared/types'

export function DecisionFormModal({
  projectId,
  decision,
  onClose,
}: {
  projectId: string
  decision?: Decision
  onClose: () => void
}) {
  const [title, setTitle] = useState(decision?.title ?? '')
  const [decisionText, setDecisionText] = useState(decision?.decision ?? '')
  const [reason, setReason] = useState(decision?.reason ?? '')
  const [date, setDate] = useState(decision ? decision.date.slice(0, 10) : new Date().toISOString().slice(0, 10))

  const create = useCreateDecision()
  const update = useUpdateDecision()
  const saving = create.isPending || update.isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !decisionText.trim()) return
    const data = { title, decision: decisionText, reason, date }
    if (decision) {
      update.mutate({ id: decision.id, data }, { onSuccess: onClose })
    } else {
      create.mutate({ projectId, ...data }, { onSuccess: onClose })
    }
  }

  return (
    <Modal title={decision ? 'Editar decisão' : 'Nova decisão'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Título">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            placeholder="Ex: Não utilizar IA no MVP"
          />
        </Field>
        <Field label="Decisão">
          <Textarea value={decisionText} onChange={(e) => setDecisionText(e.target.value)} rows={2} />
        </Field>
        <Field label="Motivo">
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} />
        </Field>
        <Field label="Data">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={saving || !title.trim() || !decisionText.trim()}>
            {decision ? 'Salvar' : 'Registrar decisão'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
