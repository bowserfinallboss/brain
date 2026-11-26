import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useState } from 'react'
import { usePhases } from '../../../api/phases'
import { useTasks, useUpdateTask } from '../../../api/tasks'
import { PriorityBadge, ProgressBar } from '../../../components/ui'
import { BOARD_STATUSES, type Phase, type Task, type TaskStatus } from '../../../../shared/types'
import { useProjectOutletContext } from '../useProjectContext'
import { TaskFormModal } from './TaskFormModal'

export function Board() {
  const { project } = useProjectOutletContext()
  const { data: phases } = usePhases(project.id)
  const { data: tasks } = useTasks(project.id)
  const update = useUpdateTask()
  const [editingId, setEditingId] = useState<string | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  const boardTasks = (tasks ?? []).filter((t) => BOARD_STATUSES.includes(t.status))
  const editingTask = boardTasks.find((t) => t.id === editingId)

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return
    const newStatus = over.id as TaskStatus
    const task = boardTasks.find((t) => t.id === active.id)
    if (task && task.status !== newStatus) {
      update.mutate({ id: task.id, data: { status: newStatus } })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-4 gap-4">
          {BOARD_STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={boardTasks.filter((t) => t.status === status)}
              phases={phases ?? []}
              onEdit={(task) => setEditingId(task.id)}
            />
          ))}
        </div>
      </DndContext>

      {editingTask && (
        <TaskFormModal projectId={project.id} task={editingTask} onClose={() => setEditingId(null)} />
      )}
    </div>
  )
}

function Column({
  status,
  tasks,
  phases,
  onEdit,
}: {
  status: TaskStatus
  tasks: Task[]
  phases: Phase[]
  onEdit: (task: Task) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[200px] flex-col gap-2 rounded-xl border border-slate-200 p-3 transition-colors ${
        isOver ? 'bg-slate-100' : 'bg-slate-50'
      }`}
    >
      <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {status} <span className="text-slate-400">({tasks.length})</span>
      </h3>
      <div className="flex flex-col gap-2">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            phaseName={phases.find((p) => p.id === task.phaseId)?.name}
            onEdit={onEdit}
          />
        ))}
      </div>
    </div>
  )
}

function TaskCard({
  task,
  phaseName,
  onEdit,
}: {
  task: Task
  phaseName: string | undefined
  onEdit: (task: Task) => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id })
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 10 } : undefined
  const subtaskDone = task.subtasks.filter((s) => s.completed).length

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => onEdit(task)}
      className={`cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <p className="text-sm font-medium text-slate-800">{task.title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority} />
        {phaseName && <span className="text-xs text-slate-400">{phaseName}</span>}
      </div>
      {task.dueDate && (
        <p className="mt-1.5 text-xs text-slate-400">
          {format(new Date(task.dueDate), 'd MMM', { locale: ptBR })}
        </p>
      )}
      {task.subtasks.length > 0 && (
        <div className="mt-2">
          <ProgressBar value={Math.round((subtaskDone / task.subtasks.length) * 100)} />
        </div>
      )}
    </div>
  )
}
