import { useMemo, useState } from 'react'
import { useIdeas } from '../../api/ideas'
import { EmptyState } from '../../components/EmptyState'
import { Card, PriorityBadge, Select, StatusBadge } from '../../components/ui'
import { IDEA_STATUSES, PRIORITIES, type Idea } from '../../../shared/types'

type Sort = 'recentes' | 'titulo' | 'prioridade'

const PRIORITY_ORDER: Record<string, number> = { Crítica: 0, Alta: 1, Média: 2, Baixa: 3 }

function sortIdeas(list: Idea[], sort: Sort) {
  const arr = [...list]
  if (sort === 'titulo') return arr.sort((a, b) => a.title.localeCompare(b.title))
  if (sort === 'prioridade') return arr.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
  return arr.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

export function IdeasPortfolio({ view }: { view: 'cards' | 'status' }) {
  const { data: ideas, isLoading } = useIdeas(false)
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [sort, setSort] = useState<Sort>('recentes')

  const filtered = useMemo(() => {
    let list = ideas ?? []
    if (view === 'cards' && status) list = list.filter((i) => i.status === status)
    if (priority) list = list.filter((i) => i.priority === priority)
    return sortIdeas(list, sort)
  }, [ideas, view, status, priority, sort])

  if (!isLoading && (ideas?.length ?? 0) === 0) {
    return <EmptyState title="Alguma ideia na cabeça?" description="Registre agora e organize depois." />
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {view === 'cards' && (
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
            <option value="">Todos os status</option>
            {IDEA_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        )}
        <Select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-auto">
          <option value="">Todas as prioridades</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="ml-auto w-auto">
          <option value="recentes">Mais recentes</option>
          <option value="titulo">Título (A-Z)</option>
          <option value="prioridade">Maior prioridade</option>
        </Select>
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-slate-400">Nenhuma ideia encontrada com esses filtros.</p>
      )}

      {view === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((idea) => (
            <Card key={idea.id} className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-800">{idea.title}</h3>
                <div className="flex shrink-0 gap-1.5">
                  <PriorityBadge priority={idea.priority} />
                  <StatusBadge status={idea.status} />
                </div>
              </div>
              {idea.summary && <p className="line-clamp-2 text-sm text-slate-500">{idea.summary}</p>}
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {IDEA_STATUSES.map((s) => {
            const items = filtered.filter((i) => i.status === s)
            return (
              <div key={s} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {s} <span className="text-slate-400">({items.length})</span>
                </h3>
                {items.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {items.map((idea) => (
                      <div key={idea.id} className="rounded-lg border border-slate-200 bg-white p-3">
                        <p className="truncate text-sm font-medium text-slate-800">{idea.title}</p>
                        <div className="mt-1.5">
                          <PriorityBadge priority={idea.priority} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
