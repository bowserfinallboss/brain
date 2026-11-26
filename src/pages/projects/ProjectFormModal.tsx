import { useState } from 'react'
import { useCreateProject, useUpdateProject } from '../../api/projects'
import { Button, Field, Input, Select, Textarea } from '../../components/ui'
import { Modal } from '../../components/Modal'
import { PRIORITIES, PROJECT_STATUSES, type Project } from '../../../shared/types'

function toDateInput(value: string | null | undefined) {
  return value ? value.slice(0, 10) : ''
}

export function ProjectFormModal({
  project,
  onClose,
  onCreated,
}: {
  project?: Project
  onClose: () => void
  onCreated?: (project: Project) => void
}) {
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [status, setStatus] = useState(project?.status ?? 'Planejamento')
  const [priority, setPriority] = useState(project?.priority ?? 'Média')
  const [startDate, setStartDate] = useState(toDateInput(project?.startDate))
  const [deadline, setDeadline] = useState(toDateInput(project?.deadline))

  const create = useCreateProject()
  const update = useUpdateProject()
  const saving = create.isPending || update.isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const data = {
      name,
      description,
      status,
      priority,
      startDate: startDate || null,
      deadline: deadline || null,
    }
    if (project) {
      update.mutate({ id: project.id, data }, { onSuccess: onClose })
    } else {
      create.mutate(data, {
        onSuccess: (created) => {
          onClose()
          onCreated?.(created)
        },
      })
    }
  }

  return (
    <Modal title={project ? 'Editar projeto' : 'Novo projeto'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Nome">
          <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder="Nome do projeto" />
        </Field>
        <Field label="Descrição">
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Prioridade">
            <Select value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Data inicial">
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </Field>
          <Field label="Prazo">
            <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </Field>
        </div>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={saving || !name.trim()}>
            {project ? 'Salvar' : 'Criar projeto'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
