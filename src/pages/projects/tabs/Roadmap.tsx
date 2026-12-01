import { differenceInCalendarDays, eachMonthOfInterval, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Inbox,
  LayoutTemplate,
  Pencil,
  Plus,
  SquarePen,
  Trash2,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useCreatePhasesFromTemplate, useDeletePhase, useMovePhase, usePhases } from '../../../api/phases'
import { useDeleteTask, useTasks } from '../../../api/tasks'
import { Button, Card, PriorityBadge, ProgressBar, SegmentedControl, StatusBadge } from '../../../components/ui'
import { ConfirmDialog } from '../../../components/Modal'
import { DEFAULT_PHASE_TEMPLATE, type Phase, type Task } from '../../../../shared/types'
import { useProjectOutletContext } from '../useProjectContext'
import { PhaseFormModal } from './PhaseFormModal'
import { PhaseTemplateModal } from './PhaseTemplateModal'
import { TaskFormModal } from './TaskFormModal'

type TaskEditing = { task?: Task; phaseId?: string } | null

export function Roadmap() {
  const { project } = useProjectOutletContext()
  const { data: phases, isLoading: loadingPhases } = usePhases(project.id)
  const { data: tasks } = useTasks(project.id)
  const [view, setView] = useState<'fases' | 'timeline'>('fases')
  const [editingPhase, setEditingPhase] = useState<Phase | 'new' | null>(null)
  const [editingTask, setEditingTask] = useState<TaskEditing>(null)
  const [templateEditor, setTemplateEditor] = useState(false)
  const [confirmPhase, setConfirmPhase] = useState<Phase | null>(null)
  const [confirmTask, setConfirmTask] = useState<Task | null>(null)
  const move = useMovePhase()
  const deletePhase = useDeletePhase()
  const deleteTask = useDeleteTask()

  const sorted = [...(phases ?? [])].sort((a, b) => a.order - b.order)
  const backlog = (tasks ?? []).filter((t) => !t.phaseId || !sorted.some((p) => p.id === t.phaseId))
  const tasksOf = (phaseId: string) => (tasks ?? []).filter((t) => t.phaseId === phaseId)

  const taskProps = {
    onEdit: (task: Task) => setEditingTask({ task }),
    onDelete: (task: Task) => setConfirmTask(task),
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <SegmentedControl
          value={view}
          onChange={setView}
          options={[
            { value: 'fases', label: 'Fases' },
            { value: 'timeline', label: 'Timeline' },
          ]}
        />
        <div className="flex gap-2">
          {sorted.length > 0 && (
            <Button variant="secondary" onClick={() => setEditingPhase('new')}>
              <Plus size={16} /> Nova fase
            </Button>
          )}
          <Button variant="primary" onClick={() => setEditingTask({})}>
            <Plus size={16} /> Nova tarefa
          </Button>
        </div>
      </div>

      {view === 'fases' ? (
        <div className="flex flex-col gap-3">
          <Section
            icon={<Inbox size={16} className="text-slate-400" />}
            title="Backlog"
            subtitle="Tarefas ainda sem fase definida"
            count={backlog.length}
            onAddTask={() => setEditingTask({})}
            defaultOpen
          >
            <TaskList tasks={backlog} empty="Nenhuma tarefa no backlog." {...taskProps} />
          </Section>

          {!loadingPhases && sorted.length === 0 && (
            <TemplateChooser
              projectId={project.id}
              onEditTemplate={() => setTemplateEditor(true)}
              onFromScratch={() => setEditingPhase('new')}
            />
          )}

          {sorted.map((phase, index) => (
            <Section
              key={phase.id}
              title={phase.name}
              badge={<StatusBadge status={phase.status} />}
              subtitle={[formatPeriod(phase), phase.deliverable && `Entregável: ${phase.deliverable}`]
                .filter(Boolean)
                .join(' · ')}
              description={phase.description}
              progress={phase.progress}
              count={tasksOf(phase.id).length}
              onAddTask={() => setEditingTask({ phaseId: phase.id })}
              leading={
                <div className="flex flex-col">
                  <Button
                    variant="ghost"
                    className="!p-1"
                    disabled={index === 0}
                    onClick={() => move.mutate({ id: phase.id, direction: 'up' })}
                    aria-label="Mover para cima"
                  >
                    <ArrowUp size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    className="!p-1"
                    disabled={index === sorted.length - 1}
                    onClick={() => move.mutate({ id: phase.id, direction: 'down' })}
                    aria-label="Mover para baixo"
                  >
                    <ArrowDown size={14} />
                  </Button>
                </div>
              }
              actions={
                <>
                  <Button variant="ghost" onClick={() => setEditingPhase(phase)} aria-label="Editar fase">
                    <Pencil size={14} />
                  </Button>
                  <Button variant="ghost" onClick={() => setConfirmPhase(phase)} aria-label="Excluir fase">
                    <Trash2 size={14} />
                  </Button>
                </>
              }
            >
              <TaskList tasks={tasksOf(phase.id)} empty="Nenhuma tarefa nesta fase." {...taskProps} />
            </Section>
          ))}
        </div>
      ) : (
        <Timeline phases={sorted} />
      )}

      {editingPhase && (
        <PhaseFormModal
          projectId={project.id}
          phase={editingPhase === 'new' ? undefined : editingPhase}
          onClose={() => setEditingPhase(null)}
        />
      )}

      {templateEditor && <PhaseTemplateModal projectId={project.id} onClose={() => setTemplateEditor(false)} />}

      {editingTask && (
        <TaskFormModal
          projectId={project.id}
          task={editingTask.task ? tasks?.find((t) => t.id === editingTask.task!.id) : undefined}
          defaultPhaseId={editingTask.phaseId}
          onClose={() => setEditingTask(null)}
        />
      )}

      {confirmPhase && (
        <ConfirmDialog
          title="Excluir fase"
          message={`Excluir a fase "${confirmPhase.name}"? As tarefas dela voltam para o Backlog.`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmPhase(null)}
          onConfirm={() => {
            deletePhase.mutate(confirmPhase.id)
            setConfirmPhase(null)
          }}
        />
      )}

      {confirmTask && (
        <ConfirmDialog
          title="Excluir tarefa"
          message={`Excluir "${confirmTask.title}"?`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmTask(null)}
          onConfirm={() => {
            deleteTask.mutate(confirmTask.id)
            setConfirmTask(null)
          }}
        />
      )}
    </div>
  )
}

function TemplateChooser({
  projectId,
  onEditTemplate,
  onFromScratch,
}: {
  projectId: string
  onEditTemplate: () => void
  onFromScratch: () => void
}) {
  const create = useCreatePhasesFromTemplate()

  return (
    <Card className="flex flex-col gap-5 border-dashed">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">Como você quer montar o roadmap?</h3>
        <p className="mt-1 text-sm text-slate-500">
          O template padrão segue o ciclo de produto:{' '}
          {DEFAULT_PHASE_TEMPLATE.map((p) => p.name).join(' → ')}.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <ChoiceButton
          icon={LayoutTemplate}
          title="Usar template padrão"
          description="Cria as 5 fases prontas para começar."
          disabled={create.isPending}
          onClick={() => create.mutate({ projectId, phases: DEFAULT_PHASE_TEMPLATE })}
        />
        <ChoiceButton
          icon={SquarePen}
          title="Usar e editar antes"
          description="Parte do template e ajusta as etapas."
          onClick={onEditTemplate}
        />
        <ChoiceButton
          icon={Plus}
          title="Criar do zero"
          description="Monta as fases uma a uma."
          onClick={onFromScratch}
        />
      </div>
      {create.error && <p className="text-sm text-red-600">{create.error.message}</p>}
    </Card>
  )
}

function ChoiceButton({
  icon: Icon,
  title,
  description,
  onClick,
  disabled,
}: {
  icon: typeof Plus
  title: string
  description: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-slate-300 hover:shadow-sm disabled:opacity-50"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-slate-900 group-hover:text-white">
        <Icon size={16} />
      </span>
      <span className="text-sm font-semibold text-slate-800">{title}</span>
      <span className="text-xs text-slate-500">{description}</span>
    </button>
  )
}

function Section({
  title,
  subtitle,
  description,
  badge,
  icon,
  leading,
  actions,
  progress,
  count,
  onAddTask,
  defaultOpen = false,
  children,
}: {
  title: string
  subtitle?: string
  description?: string | null
  badge?: ReactNode
  icon?: ReactNode
  leading?: ReactNode
  actions?: ReactNode
  progress?: number
  count: number
  onAddTask: () => void
  defaultOpen?: boolean
  children: ReactNode
}) {
  // Enquanto o usuário não clicar, abre automaticamente se houver tarefas.
  const [toggled, setToggled] = useState<boolean | null>(null)
  const open = toggled ?? (defaultOpen || count > 0)

  return (
    <Card className="!p-0">
      <div className="flex items-center gap-3 p-4">
        {leading}
        <button
          type="button"
          onClick={() => setToggled(!open)}
          className="flex min-w-0 flex-1 items-start gap-2 text-left"
        >
          <span className="mt-0.5 text-slate-400">{open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {icon}
              <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
              {badge}
              <span className="text-xs text-slate-400">
                {count} {count === 1 ? 'tarefa' : 'tarefas'}
              </span>
            </div>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
            {description && open && <p className="mt-1 text-xs text-slate-400">{description}</p>}
            {progress !== undefined && (
              <div className="mt-2 max-w-xs">
                <ProgressBar value={progress} />
              </div>
            )}
          </div>
        </button>
        <div className="flex gap-1">
          <Button variant="ghost" onClick={onAddTask} aria-label="Adicionar tarefa">
            <Plus size={14} />
          </Button>
          {actions}
        </div>
      </div>
      {open && <div className="border-t border-slate-100 px-4 py-3">{children}</div>}
    </Card>
  )
}

function TaskList({
  tasks,
  empty,
  onEdit,
  onDelete,
}: {
  tasks: Task[]
  empty: string
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}) {
  if (tasks.length === 0) return <p className="py-1 text-xs text-slate-400">{empty}</p>

  return (
    <div className="flex flex-col divide-y divide-slate-100">
      {tasks.map((task) => (
        <div key={task.id} className="group flex items-center gap-3 py-2">
          <button type="button" onClick={() => onEdit(task)} className="min-w-0 flex-1 text-left">
            <div className="flex items-center gap-2">
              <span
                className={`truncate text-sm ${task.status === 'Concluído' ? 'text-slate-400 line-through' : 'text-slate-800'}`}
              >
                {task.title}
              </span>
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
            {(task.dueDate || task.subtasks.length > 0) && (
              <p className="mt-0.5 text-xs text-slate-500">
                {[
                  task.dueDate && `Prazo: ${format(new Date(task.dueDate), 'd MMM yyyy', { locale: ptBR })}`,
                  task.subtasks.length > 0 &&
                    `${task.subtasks.filter((s) => s.completed).length}/${task.subtasks.length} subtasks`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </button>
          <Button
            variant="ghost"
            className="opacity-0 group-hover:opacity-100"
            onClick={() => onDelete(task)}
            aria-label="Excluir tarefa"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ))}
    </div>
  )
}

function formatPeriod(phase: Phase) {
  if (!phase.startDate && !phase.endDate) return 'Sem datas definidas'
  const start = phase.startDate ? format(new Date(phase.startDate), 'd MMM yyyy', { locale: ptBR }) : '?'
  const end = phase.endDate ? format(new Date(phase.endDate), 'd MMM yyyy', { locale: ptBR }) : '?'
  return `${start} — ${end}`
}

const PHASE_BAR_TONE: Record<string, string> = {
  'Não iniciada': 'bg-slate-300',
  'Em andamento': 'bg-amber-400',
  Concluída: 'bg-emerald-500',
}

function Timeline({ phases }: { phases: Phase[] }) {
  const dated = phases.filter((p) => p.startDate && p.endDate)

  if (dated.length === 0) {
    return <p className="text-sm text-slate-400">Adicione datas de início e fim às fases para ver a timeline.</p>
  }

  const starts = dated.map((p) => new Date(p.startDate!).getTime())
  const ends = dated.map((p) => new Date(p.endDate!).getTime())
  const minDate = new Date(Math.min(...starts))
  const maxDate = new Date(Math.max(...ends))
  const totalDays = Math.max(differenceInCalendarDays(maxDate, minDate), 1)
  const months = eachMonthOfInterval({ start: minDate, end: maxDate })

  return (
    <Card className="overflow-x-auto">
      <div className="min-w-[600px]">
        <div className="mb-3 flex border-b border-slate-100 pb-2 pl-40 text-xs font-medium uppercase text-slate-400">
          {months.map((m) => (
            <div key={m.toISOString()} className="flex-1 text-center">
              {format(m, 'MMM', { locale: ptBR })}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {dated.map((phase) => {
            const left = (differenceInCalendarDays(new Date(phase.startDate!), minDate) / totalDays) * 100
            const width = Math.max(
              (differenceInCalendarDays(new Date(phase.endDate!), new Date(phase.startDate!)) / totalDays) * 100,
              2,
            )
            return (
              <div key={phase.id} className="flex items-center gap-3">
                <span className="w-36 shrink-0 truncate text-sm text-slate-700">{phase.name}</span>
                <div className="relative h-3 flex-1 rounded-full bg-slate-50">
                  <div
                    className={`absolute h-3 rounded-full ${PHASE_BAR_TONE[phase.status] ?? 'bg-slate-400'}`}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`${phase.name}: ${formatPeriod(phase)}`}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
