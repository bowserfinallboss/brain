import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { usePhases } from '../../../api/phases'
import { useDeleteTask, useTasks } from '../../../api/tasks'
import { Button, Card, PriorityBadge, Select, StatusBadge } from '../../../components/ui'
import { ConfirmDialog } from '../../../components/Modal'
import { EmptyState } from '../../../components/EmptyState'
import { PRIORITIES, TASK_STATUSES, type Task } from '../../../../shared/types'
import { useProjectOutletContext } from '../useProjectContext'
import { TaskFormModal } from './TaskFormModal'

export function Backlog() {
  const { project } = useProjectOutletContext()
  const { data: phases } = usePhases(project.id)
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [phaseId, setPhaseId] = useState('')
  const { data: tasks, isLoading } = useTasks(project.id, { status, priority, phaseId })
  const deleteTask = useDeleteTask()

  const [editingId, setEditingId] = useState<string | 'new' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Task | null>(null)
  const editingTask = editingId && editingId !== 'new' ? tasks?.find((t) => t.id === editingId) : undefined

  const phaseName = (id: string | null) => phases?.find((p) => p.id === id)?.name

  const hasNoFilters = !status && !priority && !phaseId

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
            <option value="">Todos os status</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-40">
            <option value="">Todas as prioridades</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
          <Select value={phaseId} onChange={(e) => setPhaseId(e.target.value)} className="w-40">
            <option value="">Todas as fases</option>
            {phases?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
        <Button variant="primary" onClick={() => setEditingId('new')}>
          <Plus size={16} /> Nova tarefa
        </Button>
      </div>

      {!isLoading && tasks?.length === 0 && hasNoFilters && (
        <EmptyState
          title="Backlog vazio."
          description="Crie a primeira tarefa deste projeto."
          action={
            <Button variant="primary" onClick={() => setEditingId('new')}>
              <Plus size={16} /> Nova tarefa
            </Button>
          }
        />
      )}
      {!isLoading && tasks?.length === 0 && !hasNoFilters && (
        <p className="text-sm text-slate-400">Nenhuma tarefa encontrada com esses filtros.</p>
      )}

      <div className="flex flex-col gap-2">
        {tasks?.map((task) => (
          <Card key={task.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-medium text-slate-800">{task.title}</h3>
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {phaseName(task.phaseId) ?? 'Sem fase'}
                {task.dueDate && ` · Prazo: ${format(new Date(task.dueDate), 'd MMM yyyy', { locale: ptBR })}`}
                {task.subtasks.length > 0 &&
                  ` · ${task.subtasks.filter((s) => s.completed).length}/${task.subtasks.length} subtasks`}
              </p>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" onClick={() => setEditingId(task.id)}>
                <Pencil size={14} />
              </Button>
              <Button variant="ghost" onClick={() => setConfirmDelete(task)}>
                <Trash2 size={14} />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {editingId && (
        <TaskFormModal
          projectId={project.id}
          task={editingId === 'new' ? undefined : editingTask}
          onClose={() => setEditingId(null)}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Excluir tarefa"
          message={`Excluir "${confirmDelete.title}"?`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => {
            deleteTask.mutate(confirmDelete.id)
            setConfirmDelete(null)
          }}
        />
      )}
    </div>
  )
}
