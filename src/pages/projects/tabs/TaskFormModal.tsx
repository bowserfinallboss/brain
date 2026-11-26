import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { usePhases } from '../../../api/phases'
import {
  useCreateSubtask,
  useCreateTask,
  useDeleteSubtask,
  useUpdateSubtask,
  useUpdateTask,
} from '../../../api/tasks'
import { Button, Field, Input, Select, Textarea } from '../../../components/ui'
import { Modal } from '../../../components/Modal'
import { PRIORITIES, TASK_STATUSES, type Task } from '../../../../shared/types'

export function TaskFormModal({
  projectId,
  task,
  defaultPhaseId,
  onClose,
}: {
  projectId: string
  task?: Task
  defaultPhaseId?: string
  onClose: () => void
}) {
  const { data: phases } = usePhases(projectId)
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState(task?.status ?? 'Backlog')
  const [priority, setPriority] = useState(task?.priority ?? 'Média')
  const [phaseId, setPhaseId] = useState(task?.phaseId ?? defaultPhaseId ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ? task.dueDate.slice(0, 10) : '')
  const [subtaskTitle, setSubtaskTitle] = useState('')

  const create = useCreateTask()
  const update = useUpdateTask()
  const createSubtask = useCreateSubtask()
  const updateSubtask = useUpdateSubtask()
  const deleteSubtask = useDeleteSubtask()
  const saving = create.isPending || update.isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const data = {
      title,
      description,
      status,
      priority,
      phaseId: phaseId || null,
      dueDate: dueDate || null,
    }
    if (task) {
      update.mutate({ id: task.id, data }, { onSuccess: onClose })
    } else {
      create.mutate({ ...data, projectId }, { onSuccess: onClose })
    }
  }

  function handleAddSubtask() {
    if (!task || !subtaskTitle.trim()) return
    createSubtask.mutate({ taskId: task.id, title: subtaskTitle })
    setSubtaskTitle('')
  }

  return (
    <Modal title={task ? 'Editar tarefa' : 'Nova tarefa'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Título">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus placeholder="Nome da tarefa" />
        </Field>
        <Field label="Descrição">
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              {TASK_STATUSES.map((s) => (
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
          <Field label="Fase">
            <Select value={phaseId} onChange={(e) => setPhaseId(e.target.value)}>
              <option value="">Sem fase</option>
              {phases?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Prazo">
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </Field>
        </div>

        {task && (
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-4">
            <span className="text-xs font-medium text-slate-500">
              Subtasks {task.subtasks.length > 0 && `(${task.subtasks.filter((s) => s.completed).length}/${task.subtasks.length} concluídas)`}
            </span>
            <div className="flex flex-col gap-1.5">
              {task.subtasks.map((s) => (
                <div key={s.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={s.completed}
                    onChange={(e) => updateSubtask.mutate({ id: s.id, data: { completed: e.target.checked } })}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span className={`flex-1 text-sm ${s.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                    {s.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteSubtask.mutate(s.id)}
                    className="text-slate-300 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-1 flex gap-2">
              <Input
                value={subtaskTitle}
                onChange={(e) => setSubtaskTitle(e.target.value)}
                placeholder="Nova subtask"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddSubtask()
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={handleAddSubtask}>
                <Plus size={14} />
              </Button>
            </div>
          </div>
        )}

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={saving || !title.trim()}>
            {task ? 'Salvar' : 'Criar tarefa'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
