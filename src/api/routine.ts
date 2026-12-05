// Ferramenta Rotina: categorias, checklists e itens (Supabase direto, protegido por RLS).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Checklist, ChecklistItem, RoutineCategory } from '../../shared/types'

type Result<T> = { data: T | null; error: { message: string } | null }
function unwrap<T>({ data, error }: Result<T>): T {
  if (error) throw new Error(error.message)
  return data as T
}

async function nextOrder(table: string, column?: string, value?: string) {
  let query = supabase.from(table).select('order')
  if (column && value) query = query.eq(column, value)
  const rows = unwrap<{ order: number }[]>(await query.order('order', { ascending: false }).limit(1))
  return (rows[0]?.order ?? -1) + 1
}

const routineDb = {
  categories: async () =>
    unwrap<RoutineCategory[]>(await supabase.from('routine_categories').select('*').order('order').order('createdAt')),
  createCategory: async (data: { name: string; color: string }) =>
    unwrap<RoutineCategory>(
      await supabase
        .from('routine_categories')
        .insert({ ...data, order: await nextOrder('routine_categories') })
        .select()
        .single(),
    ),
  updateCategory: async (id: string, data: { name?: string; color?: string }) =>
    unwrap<RoutineCategory>(await supabase.from('routine_categories').update(data).eq('id', id).select().single()),
  deleteCategory: async (id: string) => {
    unwrap(await supabase.from('routine_categories').delete().eq('id', id))
  },

  checklists: async (categoryId: string) =>
    unwrap<Checklist[]>(
      await supabase
        .from('checklists')
        .select('*, items:checklist_items(*)')
        .eq('categoryId', categoryId)
        .order('order')
        .order('createdAt')
        .order('order', { referencedTable: 'checklist_items' })
        .order('createdAt', { referencedTable: 'checklist_items' }),
    ),
  createChecklist: async (categoryId: string, title: string) =>
    unwrap(
      await supabase
        .from('checklists')
        .insert({ categoryId, title, order: await nextOrder('checklists', 'categoryId', categoryId) }),
    ),
  updateChecklist: async (id: string, title: string) => {
    unwrap(await supabase.from('checklists').update({ title }).eq('id', id))
  },
  deleteChecklist: async (id: string) => {
    unwrap(await supabase.from('checklists').delete().eq('id', id))
  },
  resetChecklist: async (id: string) => {
    unwrap(await supabase.from('checklist_items').update({ completed: false }).eq('checklistId', id))
  },

  /** Contagem de itens (feitos/total) por categoria, para a navegação. */
  summary: async () => {
    const rows = unwrap<{ categoryId: string; items: { completed: boolean }[] }[]>(
      await supabase.from('checklists').select('categoryId, items:checklist_items(completed)'),
    )
    const out: Record<string, { done: number; total: number }> = {}
    for (const r of rows) {
      const s = (out[r.categoryId] ??= { done: 0, total: 0 })
      s.total += r.items.length
      s.done += r.items.filter((i) => i.completed).length
    }
    return out
  },
  restoreItem: async (item: Pick<ChecklistItem, 'checklistId' | 'title' | 'completed' | 'order'>) =>
    unwrap(await supabase.from('checklist_items').insert(item)),

  createItem: async (checklistId: string, title: string) =>
    unwrap(
      await supabase
        .from('checklist_items')
        .insert({ checklistId, title, order: await nextOrder('checklist_items', 'checklistId', checklistId) }),
    ),
  updateItem: async (id: string, data: Partial<Pick<ChecklistItem, 'title' | 'completed'>>) => {
    unwrap(await supabase.from('checklist_items').update(data).eq('id', id))
  },
  deleteItem: async (id: string) => {
    unwrap(await supabase.from('checklist_items').delete().eq('id', id))
  },
}

// ---------------------------------------------------------------- hooks

export function useCategories() {
  return useQuery({ queryKey: ['routine', 'categories'], queryFn: routineDb.categories })
}

export function useCategorySummary() {
  return useQuery({ queryKey: ['routine', 'summary'], queryFn: routineDb.summary })
}

export function useChecklists(categoryId: string | undefined) {
  return useQuery({
    queryKey: ['routine', 'checklists', categoryId],
    queryFn: () => routineDb.checklists(categoryId!),
    enabled: !!categoryId,
  })
}

function useRoutineMutation<V, R>(fn: (vars: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['routine'] }),
  })
}

export const useCreateCategory = () =>
  useRoutineMutation((d: { name: string; color: string }) => routineDb.createCategory(d))
export const useUpdateCategory = () =>
  useRoutineMutation(({ id, ...d }: { id: string; name?: string; color?: string }) => routineDb.updateCategory(id, d))
export const useDeleteCategory = () => useRoutineMutation((id: string) => routineDb.deleteCategory(id))

export const useCreateChecklist = () =>
  useRoutineMutation(({ categoryId, title }: { categoryId: string; title: string }) =>
    routineDb.createChecklist(categoryId, title),
  )
export const useUpdateChecklist = () =>
  useRoutineMutation(({ id, title }: { id: string; title: string }) => routineDb.updateChecklist(id, title))
export const useDeleteChecklist = () => useRoutineMutation((id: string) => routineDb.deleteChecklist(id))

export const useRenameItem = () =>
  useRoutineMutation(({ id, title }: { id: string; title: string }) => routineDb.updateItem(id, { title }))

// ---------------------------------------------------------------- itens (otimistas: a tela responde na hora)

type Lists = Checklist[] | undefined

function useOptimistic<V>(
  categoryId: string,
  fn: (vars: V) => Promise<unknown>,
  apply: (lists: Lists, vars: V) => Lists,
) {
  const qc = useQueryClient()
  const key = ['routine', 'checklists', categoryId]
  return useMutation({
    mutationFn: fn,
    onMutate: async (vars: V) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<Checklist[]>(key)
      qc.setQueryData<Checklist[]>(key, (lists) => apply(lists, vars))
      return { previous }
    },
    onError: (_e, _v, ctx) => ctx?.previous && qc.setQueryData(key, ctx.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: ['routine'] }),
  })
}

const mapItems = (lists: Lists, f: (items: ChecklistItem[], listId: string) => ChecklistItem[]) =>
  lists?.map((l) => ({ ...l, items: f(l.items, l.id) }))

export const useToggleItem = (categoryId: string) =>
  useOptimistic(
    categoryId,
    ({ id, completed }: { id: string; completed: boolean }) => routineDb.updateItem(id, { completed }),
    (lists, { id, completed }) => mapItems(lists, (items) => items.map((i) => (i.id === id ? { ...i, completed } : i))),
  )

export const useCreateItems = (categoryId: string) =>
  useOptimistic(
    categoryId,
    async ({ checklistId, titles }: { checklistId: string; titles: string[] }) => {
      for (const title of titles) await routineDb.createItem(checklistId, title)
    },
    (lists, { checklistId, titles }) =>
      mapItems(lists, (items, listId) =>
        listId !== checklistId
          ? items
          : [
              ...items,
              ...titles.map((title, i) => ({
                id: `tmp-${Date.now()}-${i}`,
                checklistId,
                title,
                completed: false,
                order: items.length + i,
                createdAt: new Date().toISOString(),
              })),
            ],
      ),
  )

export const useDeleteItem = (categoryId: string) =>
  useOptimistic(
    categoryId,
    (item: ChecklistItem) => routineDb.deleteItem(item.id),
    (lists, item) => mapItems(lists, (items) => items.filter((i) => i.id !== item.id)),
  )

export const useRestoreItem = () =>
  useRoutineMutation((item: ChecklistItem) =>
    routineDb.restoreItem({ checklistId: item.checklistId, title: item.title, completed: item.completed, order: item.order }),
  )

export const useResetChecklist = (categoryId: string) =>
  useOptimistic(
    categoryId,
    (id: string) => routineDb.resetChecklist(id),
    (lists, id) => mapItems(lists, (items, listId) => (listId === id ? items.map((i) => ({ ...i, completed: false })) : items)),
  )
