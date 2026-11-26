import { ArrowLeft, ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'

export function DemandasPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
        <ClipboardList size={26} strokeWidth={1.75} />
      </span>
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Demandas</h1>
        <p className="mt-1 text-sm text-slate-500">Esta ferramenta ainda vai ser construída.</p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
      >
        <ArrowLeft size={16} /> Voltar ao Hub
      </Link>
    </div>
  )
}
