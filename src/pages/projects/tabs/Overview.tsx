import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CheckCircle2, Circle, Clock, ListTodo, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card, ProgressBar, StatusBadge } from '../../../components/ui'
import { useProjectOutletContext } from '../useProjectContext'

export function Overview() {
  const { project } = useProjectOutletContext()

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <InfoCard label="Status">
          <StatusBadge status={project.status} />
        </InfoCard>
        <InfoCard label="Progresso">
          <ProgressBar value={project.progress} />
        </InfoCard>
        <InfoCard label="Prazo">
          <span className="text-sm font-medium text-slate-800">
            {project.deadline ? format(new Date(project.deadline), "d 'de' MMM, yyyy", { locale: ptBR }) : 'Sem prazo'}
          </span>
        </InfoCard>
        <InfoCard label="Fase atual">
          <span className="text-sm font-medium text-slate-800">
            {project.currentPhase ? project.currentPhase.name : 'Nenhuma'}
          </span>
        </InfoCard>
      </div>

      <Card className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">Próximo milestone</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">
            {project.nextMilestone ? project.nextMilestone.name : 'Nenhum milestone pendente'}
          </p>
        </div>
        {project.nextMilestone && (
          <span className="text-xs text-slate-500">
            {format(new Date(project.nextMilestone.date), "d 'de' MMM, yyyy", { locale: ptBR })}
          </span>
        )}
      </Card>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">Tarefas</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <TaskStat icon={ListTodo} label="Total" value={project.taskTotal} />
          <TaskStat icon={CheckCircle2} label="Concluídas" value={project.taskDone} />
          <TaskStat icon={Circle} label="Em andamento" value={project.taskInProgress} />
          <TaskStat icon={TriangleAlert} label="Atrasadas" value={project.taskOverdue} warn />
        </div>
      </div>
    </div>
  )
}

function InfoCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-2">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      {children}
    </Card>
  )
}

function TaskStat({
  icon: Icon,
  label,
  value,
  warn,
}: {
  icon: typeof Clock
  label: string
  value: number
  warn?: boolean
}) {
  return (
    <Card className="flex items-center gap-3">
      <div className={`rounded-lg p-2 ${warn && value ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
        <Icon size={16} />
      </div>
      <div>
        <p className="text-lg font-semibold text-slate-900">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </Card>
  )
}
