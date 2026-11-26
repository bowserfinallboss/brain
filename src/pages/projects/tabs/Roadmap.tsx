import { differenceInCalendarDays, eachMonthOfInterval, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDeletePhase, useMovePhase, usePhases } from '../../../api/phases'
import { Button, Card, ProgressBar, SegmentedControl, StatusBadge } from '../../../components/ui'
import { ConfirmDialog } from '../../../components/Modal'
import { EmptyState } from '../../../components/EmptyState'
import type { Phase } from '../../../../shared/types'
import { useProjectOutletContext } from '../useProjectContext'
import { PhaseFormModal } from './PhaseFormModal'

export function Roadmap() {
  const { project } = useProjectOutletContext()
  const { data: phases, isLoading } = usePhases(project.id)
  const [view, setView] = useState<'fases' | 'timeline'>('fases')
  const [editing, setEditing] = useState<Phase | 'new' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Phase | null>(null)
  const move = useMovePhase()
  const deletePhase = useDeletePhase()

  const sorted = [...(phases ?? [])].sort((a, b) => a.order - b.order)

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
        {sorted.length > 0 && (
          <Button variant="primary" onClick={() => setEditing('new')}>
            <Plus size={16} /> Criar fase
          </Button>
        )}
      </div>

      {!isLoading && sorted.length === 0 && (
        <EmptyState
          title="Nenhuma fase criada."
          description="Comece estruturando a primeira etapa do projeto."
          action={
            <Button variant="primary" onClick={() => setEditing('new')}>
              <Plus size={16} /> Criar fase
            </Button>
          }
        />
      )}

      {view === 'fases' ? (
        <div className="flex flex-col gap-3">
          {sorted.map((phase, index) => (
            <Card key={phase.id} className="flex items-center gap-4">
              <div className="flex flex-col gap-1">
                <Button
                  variant="ghost"
                  className="!p-1"
                  disabled={index === 0}
                  onClick={() => move.mutate({ id: phase.id, direction: 'up' })}
                >
                  <ArrowUp size={14} />
                </Button>
                <Button
                  variant="ghost"
                  className="!p-1"
                  disabled={index === sorted.length - 1}
                  onClick={() => move.mutate({ id: phase.id, direction: 'down' })}
                >
                  <ArrowDown size={14} />
                </Button>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-800">{phase.name}</h3>
                  <StatusBadge status={phase.status} />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{formatPeriod(phase)}</p>
                <div className="mt-2 max-w-xs">
                  <ProgressBar value={phase.progress} />
                </div>
              </div>

              <div className="flex gap-1">
                <Button variant="ghost" onClick={() => setEditing(phase)}>
                  <Pencil size={14} />
                </Button>
                <Button variant="ghost" onClick={() => setConfirmDelete(phase)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Timeline phases={sorted} />
      )}

      {editing && (
        <PhaseFormModal
          projectId={project.id}
          phase={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Excluir fase"
          message={`Excluir a fase "${confirmDelete.name}"? As tarefas associadas ficarão sem fase.`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => {
            deletePhase.mutate(confirmDelete.id)
            setConfirmDelete(null)
          }}
        />
      )}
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
