import { useState } from 'react'
import { useCreateIdea, useUpdateIdea } from '../../api/ideas'
import { Button } from '../../components/ui'
import { Field, Select, Textarea, Input } from '../../components/ui'
import { Modal } from '../../components/Modal'
import { IDEA_STATUSES, PRIORITIES, type Idea } from '../../../shared/types'

export function IdeaFormModal({ idea, onClose }: { idea?: Idea; onClose: () => void }) {
  const [title, setTitle] = useState(idea?.title ?? '')
  const [summary, setSummary] = useState(idea?.summary ?? '')
  const [problem, setProblem] = useState(idea?.problem ?? '')
  const [hypothesis, setHypothesis] = useState(idea?.hypothesis ?? '')
  const [objective, setObjective] = useState(idea?.objective ?? '')
  const [expectedResult, setExpectedResult] = useState(idea?.expectedResult ?? '')
  const [priority, setPriority] = useState(idea?.priority ?? 'Média')
  const [status, setStatus] = useState(idea?.status ?? 'Rascunho')

  const create = useCreateIdea()
  const update = useUpdateIdea()
  const saving = create.isPending || update.isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const data = { title, summary, problem, hypothesis, objective, expectedResult, priority, status }
    if (idea) {
      update.mutate({ id: idea.id, data }, { onSuccess: onClose })
    } else {
      create.mutate(data, { onSuccess: onClose })
    }
  }

  return (
    <Modal title={idea ? 'Editar ideia' : 'Nova ideia'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Título">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus placeholder="Nome da ideia" />
        </Field>
        <Field label="Resumo">
          <Textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Problema">
            <Textarea value={problem} onChange={(e) => setProblem(e.target.value)} rows={3} />
          </Field>
          <Field label="Hipótese">
            <Textarea value={hypothesis} onChange={(e) => setHypothesis(e.target.value)} rows={3} />
          </Field>
          <Field label="Objetivo">
            <Textarea value={objective} onChange={(e) => setObjective(e.target.value)} rows={3} />
          </Field>
          <Field label="Resultado esperado">
            <Textarea value={expectedResult} onChange={(e) => setExpectedResult(e.target.value)} rows={3} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Prioridade">
            <Select value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              {IDEA_STATUSES.map((s) => (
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
          <Button type="submit" variant="primary" disabled={saving || !title.trim()}>
            {idea ? 'Salvar' : 'Criar ideia'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
