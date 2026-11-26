import { Archive, ArrowLeft, LayoutDashboard, Lightbulb, FolderKanban, LogOut } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useProjects } from '../api/projects'
import { useAuth } from '../auth/AuthProvider'
import { PM } from '../routes'

const NAV_ITEMS = [
  { to: PM, label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: `${PM}/ideias`, label: 'Ideias', icon: Lightbulb },
  { to: `${PM}/projetos`, label: 'Projetos', icon: FolderKanban },
  { to: `${PM}/arquivados`, label: 'Arquivados', icon: Archive },
]

export function Sidebar() {
  const { data: projects } = useProjects(false)
  const { signOut } = useAuth()
  const recent = [...(projects ?? [])]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5)

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex flex-col gap-1 px-5 py-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-slate-700"
        >
          <ArrowLeft size={12} /> Voltar ao Hub
        </Link>
        <span className="text-sm font-semibold tracking-tight text-slate-900">Gerenciador de Projetos</span>
      </div>

      <nav className="flex flex-col gap-0.5 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`
            }
          >
            <Icon size={17} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 flex min-h-0 flex-1 flex-col px-3">
        <span className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Projetos recentes
        </span>
        <div className="mt-2 flex flex-col gap-0.5 overflow-y-auto">
          {recent.length === 0 && <p className="px-3 py-2 text-xs text-slate-400">Nenhum projeto ainda</p>}
          {recent.map((project) => (
            <NavLink
              key={project.id}
              to={`${PM}/projetos/${project.id}`}
              className={({ isActive }) =>
                `truncate rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`
              }
            >
              {project.name}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 px-3 py-3">
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
        >
          <LogOut size={17} strokeWidth={2} /> Sair
        </button>
      </div>
    </aside>
  )
}
