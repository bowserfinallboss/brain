import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CircleCheck, FolderKanban, Lightbulb, Plus, Presentation, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDashboard } from '../api/dashboard'
import { Card, Button, Badge } from '../components/ui'
import { PortfolioSection } from './dashboard/PortfolioSection'
import { IdeaFormModal } from './ideas/IdeaFormModal'
import { ProjectFormModal } from './projects/ProjectFormModal'
import { PM } from '../routes'

const STAT_ICONS = {
  active: FolderKanban,
  ideas: Lightbulb,
  done: CircleCheck,
  overdue: TriangleAlert,
}

export function Dashboard() {
  const { data, isLoading } = useDashboard()
  const [newIdea, setNewIdea] = useState(false)
  const [newProject, setNewProject] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">O que você está fazendo e como estão seus projetos.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => navigate(`${PM}/apresentacao`)}>
            <Presentation size={16} /> Modo apresentação
          </Button>
          <Button variant="secondary" onClick={() => setNewIdea(true)}>
            <Plus size={16} /> Nova ideia
          </Button>
          <Button variant="primary" onClick={() => setNewProject(true)}>
            <Plus size={16} /> Novo projeto
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={STAT_ICONS.active} label="Projetos ativos" value={data?.activeProjects} />
        <StatCard icon={STAT_ICONS.ideas} label="Ideias abertas" value={data?.openIdeas} />
        <StatCard icon={STAT_ICONS.done} label="Projetos concluídos" value={data?.completedProjects} />
        <StatCard icon={STAT_ICONS.overdue} label="Tarefas atrasadas" value={data?.overdueTasks} warn />
      </div>

      <PortfolioSection />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-slate-700">Próximas entregas</h2>
        {!isLoading && data?.upcomingMilestones.length === 0 && (
          <p className="text-sm text-slate-400">Nenhum milestone pendente no momento.</p>
        )}
        <div className="flex flex-col gap-2">
          {data?.upcomingMilestones.map((m) => (
            <Card
              key={m.id}
              className="flex cursor-pointer items-center justify-between !py-3"
              onClick={() => navigate(`${PM}/projetos/${m.projectId}/milestones`)}
            >
              <div>
                <p className="text-sm font-medium text-slate-800">{m.name}</p>
                <p className="text-xs text-slate-500">{m.projectName}</p>
              </div>
              <div className="flex items-center gap-2">
                {m.overdue && <Badge tone="red">Atrasado</Badge>}
                <span className="text-xs text-slate-500">
                  {format(new Date(m.date), "d 'de' MMM, yyyy", { locale: ptBR })}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {newIdea && <IdeaFormModal onClose={() => setNewIdea(false)} />}
      {newProject && (
        <ProjectFormModal
          onClose={() => setNewProject(false)}
          onCreated={(project) => navigate(`${PM}/projetos/${project.id}`)}
        />
      )}
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  warn,
}: {
  icon: typeof FolderKanban
  label: string
  value: number | undefined
  warn?: boolean
}) {
  return (
    <Card className="flex items-center gap-3">
      <div className={`rounded-lg p-2 ${warn && value ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-lg font-semibold text-slate-900">{value ?? '–'}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </Card>
  )
}
