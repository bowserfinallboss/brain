import { ClipboardList, FolderKanban, ListChecks, LogOut, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { DEMANDAS, PM, ROTINA } from '../../routes'

type Tool = {
  to: string
  title: string
  description: string
  icon: LucideIcon
  soon?: boolean
}

const TOOLS: Tool[] = [
  {
    to: PM,
    title: 'Gerenciador de Projetos',
    description: 'Ideias, roadmap e board dos seus projetos.',
    icon: FolderKanban,
  },
  {
    to: ROTINA,
    title: 'Rotina',
    description: 'Tarefas e checklists organizados por categoria.',
    icon: ListChecks,
  },
  {
    to: DEMANDAS,
    title: 'Demandas',
    description: 'Registro e acompanhamento de demandas.',
    icon: ClipboardList,
    soon: true,
  },
]

export function HubHome() {
  const { session, signOut } = useAuth()
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-12">
      <div className="absolute right-6 top-6 flex items-center gap-3 text-xs text-slate-500">
        <span>{session?.user.email}</span>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <LogOut size={14} /> Sair
        </button>
      </div>
      <div className="w-full max-w-4xl">
        <div className="mb-10 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">BRAIN</h1>
          <p className="mt-2 text-sm text-slate-500">Escolha uma ferramenta para começar.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TOOLS.map(({ to, title, description, icon: Icon, soon }) => (
            <Link
              key={to}
              to={to}
              className="group relative flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              {soon && (
                <span className="absolute right-4 top-4 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                  Em breve
                </span>
              )}
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-slate-900 group-hover:text-white">
                <Icon size={22} strokeWidth={1.75} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                <p className="mt-1 text-sm text-slate-500">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
