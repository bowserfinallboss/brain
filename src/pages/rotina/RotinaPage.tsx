import { ArrowLeft, Check, Eye, EyeOff, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  useCategories,
  useCategorySummary,
  useChecklists,
  useCreateCategory,
  useCreateChecklist,
  useCreateItems,
  useDeleteCategory,
  useDeleteChecklist,
  useDeleteItem,
  useRenameItem,
  useResetChecklist,
  useRestoreItem,
  useToggleItem,
  useUpdateCategory,
  useUpdateChecklist,
} from '../../api/routine'
import { ConfirmDialog, Modal } from '../../components/Modal'
import { Button, Field, Input } from '../../components/ui'
import { CATEGORY_COLORS, type Checklist, type ChecklistItem, type RoutineCategory } from '../../../shared/types'
import { ActionMenu, CheckMark, DOT, useToast } from './parts'

type Summary = Record<string, { done: number; total: number }>
type ShowToast = ReturnType<typeof useToast>['show']

const QUICK_START: { name: string; color: string }[] = [
  { name: 'Manhã', color: 'amber' },
  { name: 'Trabalho', color: 'blue' },
  { name: 'Casa', color: 'emerald' },
  { name: 'Saúde', color: 'rose' },
]

export function RotinaPage() {
  const { data: categories, isLoading } = useCategories()
  const { data: summary = {} } = useCategorySummary()
  const [params, setParams] = useSearchParams()
  const [categoryModal, setCategoryModal] = useState<RoutineCategory | 'new' | null>(null)
  const toast = useToast()

  const selected = categories?.find((c) => c.id === params.get('c')) ?? categories?.[0]
  const select = (id: string) => setParams({ c: id }, { replace: true })

  return (
    <div className="min-h-dvh bg-slate-50 lg:flex">
      {/* Desktop: navegação lateral */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex flex-col gap-1 px-5 py-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-slate-700"
          >
            <ArrowLeft size={12} /> Voltar ao Hub
          </Link>
          <span className="text-sm font-semibold tracking-tight text-slate-900">Rotina</span>
        </div>
        <span className="px-6 text-xs font-semibold uppercase tracking-wide text-slate-400">Categorias</span>
        <nav aria-label="Categorias" className="mt-2 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3">
          {categories?.map((cat) => {
            const s = summary[cat.id]
            const active = selected?.id === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => select(cat.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  active ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[cat.color] ?? DOT.slate}`} />
                <span className="flex-1 truncate">{cat.name}</span>
                {s && s.total > 0 && <Count done={s.done} total={s.total} />}
              </button>
            )
          })}
        </nav>
        <div className="border-t border-slate-200 p-3">
          <Button variant="secondary" className="w-full" onClick={() => setCategoryModal('new')}>
            <Plus size={16} /> Nova categoria
          </Button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Celular/tablet: cabeçalho fixo com categorias em chips roláveis */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
          <div className="flex h-14 items-center gap-1 px-2">
            <Link
              to="/"
              aria-label="Voltar ao Hub"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <ArrowLeft size={20} />
            </Link>
            <span className="flex-1 text-base font-semibold text-slate-900">Rotina</span>
            <button
              type="button"
              onClick={() => setCategoryModal('new')}
              aria-label="Nova categoria"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <Plus size={20} />
            </button>
          </div>
          {!!categories?.length && (
            <nav
              aria-label="Categorias"
              className="flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {categories.map((cat) => {
                const s = summary[cat.id]
                const active = selected?.id === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    ref={active ? (el) => el?.scrollIntoView({ block: 'nearest', inline: 'nearest' }) : undefined}
                    onClick={() => select(cat.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex h-9 shrink-0 snap-start items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 active:bg-slate-100'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${DOT[cat.color] ?? DOT.slate}`} />
                    {cat.name}
                    {s && s.total > 0 && (
                      <span className={`text-xs tabular-nums ${active ? 'text-white/70' : 'text-slate-400'}`}>
                        {s.done}/{s.total}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          )}
        </header>

        <main className="px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-5xl">
            {!isLoading && !selected && <Welcome onCustom={() => setCategoryModal('new')} onCreated={select} />}
            {selected && (
              <CategoryView
                key={selected.id}
                category={selected}
                summary={summary}
                onEdit={() => setCategoryModal(selected)}
                onDeleted={() => setParams({}, { replace: true })}
                toast={toast.show}
              />
            )}
          </div>
        </main>
      </div>

      {categoryModal && (
        <CategoryModal
          category={categoryModal === 'new' ? undefined : categoryModal}
          onClose={() => setCategoryModal(null)}
          onCreated={(c) => select(c.id)}
        />
      )}
      {toast.node}
    </div>
  )
}

function Count({ done, total }: { done: number; total: number }) {
  return (
    <span className={`text-xs tabular-nums ${done === total ? 'text-emerald-600' : 'text-slate-400'}`}>
      {done}/{total}
    </span>
  )
}

function Welcome({ onCustom, onCreated }: { onCustom: () => void; onCreated: (id: string) => void }) {
  const create = useCreateCategory()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-12 text-center sm:py-20">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-200">
        <Check size={26} />
      </span>
      <h1 className="mt-5 text-lg font-semibold text-slate-900">Organize sua rotina</h1>
      <p className="mt-2 text-sm text-slate-500">
        Crie categorias e, dentro delas, checklists com os itens que quiser. Comece com uma sugestão:
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {QUICK_START.map((q) => (
          <button
            key={q.name}
            type="button"
            disabled={create.isPending}
            onClick={() => create.mutate(q, { onSuccess: (c) => onCreated(c.id) })}
            className="flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 active:bg-slate-50 disabled:opacity-50"
          >
            <span className={`h-2 w-2 rounded-full ${DOT[q.color]}`} />
            {q.name}
          </button>
        ))}
      </div>
      <Button variant="primary" className="mt-4 min-h-11" onClick={onCustom}>
        <Plus size={16} /> Criar categoria personalizada
      </Button>
    </div>
  )
}

function CategoryView({
  category,
  summary,
  onEdit,
  onDeleted,
  toast,
}: {
  category: RoutineCategory
  summary: Summary
  onEdit: () => void
  onDeleted: () => void
  toast: ShowToast
}) {
  const { data: checklists, isLoading } = useChecklists(category.id)
  const deleteCategory = useDeleteCategory()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [hideDone, setHideDone] = useState(false)

  const s = summary[category.id] ?? { done: 0, total: 0 }
  const pct = s.total ? Math.round((s.done / s.total) * 100) : 0

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[category.color] ?? DOT.slate}`} />
            <h1 className="truncate text-xl font-semibold text-slate-900">{category.name}</h1>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {checklists?.length ?? 0} {checklists?.length === 1 ? 'checklist' : 'checklists'}
            {s.total > 0 && ` · ${s.done} de ${s.total} itens feitos`}
          </p>
          {s.total > 0 && (
            <div className="mt-3 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-slate-200/70">
              <div
                className={`h-full rounded-full transition-all duration-300 ${pct === 100 ? 'bg-emerald-500' : 'bg-slate-900'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          )}
        </div>
        {s.done > 0 && (
          <button
            type="button"
            onClick={() => setHideDone((h) => !h)}
            aria-pressed={hideDone}
            aria-label={hideDone ? 'Mostrar itens feitos' : 'Ocultar itens feitos'}
            title={hideDone ? 'Mostrar itens feitos' : 'Ocultar itens feitos'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors sm:w-auto sm:px-3 ${
              hideDone ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {hideDone ? <EyeOff size={15} /> : <Eye size={15} />}
            <span className="hidden sm:inline">{hideDone ? 'Mostrando pendentes' : 'Ocultar feitos'}</span>
          </button>
        )}
        <ActionMenu
          label="Ações da categoria"
          items={[
            { label: 'Editar categoria', icon: Pencil, onSelect: onEdit },
            { label: 'Excluir categoria', icon: Trash2, danger: true, onSelect: () => setConfirmDelete(true) },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {checklists?.map((list) => (
          <ChecklistCard key={list.id} list={list} categoryId={category.id} hideDone={hideDone} toast={toast} />
        ))}
        {!isLoading && <NewChecklist categoryId={category.id} prominent={checklists?.length === 0} />}
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Excluir categoria"
          message={`Excluir "${category.name}" e todos os ${checklists?.length ?? 0} checklists dela? Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deleteCategory.mutate(category.id)
            setConfirmDelete(false)
            onDeleted()
          }}
        />
      )}
    </div>
  )
}

function NewChecklist({ categoryId, prominent }: { categoryId: string; prominent: boolean }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const create = useCreateChecklist()

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    create.mutate(
      { categoryId, title: title.trim() },
      {
        onSuccess: () => {
          setTitle('')
          setOpen(false)
        },
      },
    )
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 text-sm font-medium text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-700 ${
          prominent ? 'min-h-40 flex-col' : 'min-h-14'
        }`}
      >
        <Plus size={prominent ? 22 : 16} />
        {prominent ? (
          <>
            <span className="text-slate-700">Criar o primeiro checklist</span>
            <span className="text-xs font-normal text-slate-400">Ex: Abertura do dia, Compras, Treino</span>
          </>
        ) : (
          'Novo checklist'
        )}
      </button>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl border border-slate-300 bg-white p-4 shadow-sm">
      <Input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        placeholder="Nome do checklist"
        enterKeyHint="done"
        className="min-h-11 text-base sm:text-sm"
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" className="min-h-10" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary" className="min-h-10" disabled={!title.trim() || create.isPending}>
          Criar checklist
        </Button>
      </div>
    </form>
  )
}

function ChecklistCard({
  list,
  categoryId,
  hideDone,
  toast,
}: {
  list: Checklist
  categoryId: string
  hideDone: boolean
  toast: ShowToast
}) {
  const [renaming, setRenaming] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const updateChecklist = useUpdateChecklist()
  const deleteChecklist = useDeleteChecklist()
  const reset = useResetChecklist(categoryId)

  const done = list.items.filter((i) => i.completed).length
  const total = list.items.length
  const complete = total > 0 && done === total
  const visible = hideDone ? list.items.filter((i) => !i.completed) : list.items

  return (
    <section
      aria-label={list.title}
      className={`flex flex-col rounded-xl border bg-white transition-colors ${complete ? 'border-emerald-200' : 'border-slate-200'}`}
    >
      <div className="flex items-start gap-2 px-4 pb-2 pt-3">
        <div className="min-w-0 flex-1 pt-1.5">
          {renaming ? (
            <InlineEdit
              value={list.title}
              onSave={(title) => {
                updateChecklist.mutate({ id: list.id, title })
                setRenaming(false)
              }}
              onCancel={() => setRenaming(false)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setRenaming(true)}
              title="Renomear"
              className="block max-w-full truncate text-left text-[15px] font-semibold text-slate-800 hover:text-slate-600"
            >
              {list.title}
            </button>
          )}
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${complete ? 'bg-emerald-500' : 'bg-slate-900'}`}
                style={{ width: `${total ? (done / total) * 100 : 0}%` }}
              />
            </div>
            <span className={`text-xs tabular-nums ${complete ? 'font-medium text-emerald-600' : 'text-slate-400'}`}>
              {complete ? 'Concluído' : `${done}/${total}`}
            </span>
          </div>
        </div>
        <ActionMenu
          label={`Ações de ${list.title}`}
          items={[
            { label: 'Renomear', icon: Pencil, onSelect: () => setRenaming(true) },
            { label: 'Desmarcar todos', icon: RotateCcw, onSelect: () => reset.mutate(list.id), disabled: done === 0 },
            { label: 'Excluir checklist', icon: Trash2, danger: true, onSelect: () => setConfirmDelete(true) },
          ]}
        />
      </div>

      <ul className="flex flex-col px-2">
        {visible.map((item) => (
          <ItemRow key={item.id} item={item} categoryId={categoryId} toast={toast} />
        ))}
      </ul>
      {hideDone && done > 0 && (
        <p className="px-4 py-1 text-xs text-slate-400">
          {done} {done === 1 ? 'item feito oculto' : 'itens feitos ocultos'}
        </p>
      )}

      {complete && (
        <button
          type="button"
          onClick={() => reset.mutate(list.id)}
          className="mx-4 mt-1 flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-emerald-50 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
        >
          <RotateCcw size={13} /> Tudo feito! Reiniciar checklist
        </button>
      )}

      <AddItem checklistId={list.id} categoryId={categoryId} />

      {confirmDelete && (
        <ConfirmDialog
          title="Excluir checklist"
          message={`Excluir "${list.title}" e ${total === 1 ? 'o item dele' : `os ${total} itens dele`}?`}
          confirmLabel="Excluir"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deleteChecklist.mutate(list.id)
            setConfirmDelete(false)
          }}
        />
      )}
    </section>
  )
}

function AddItem({ checklistId, categoryId }: { checklistId: string; categoryId: string }) {
  const [text, setText] = useState('')
  const create = useCreateItems(categoryId)

  const add = (titles: string[]) => {
    const clean = titles.map((t) => t.trim()).filter(Boolean)
    if (clean.length) create.mutate({ checklistId, titles: clean })
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    add([text])
    setText('')
  }

  // Colar uma lista (uma linha por item) cria vários itens de uma vez.
  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text')
    if (!pasted.includes('\n')) return
    e.preventDefault()
    add(pasted.split(/\r?\n/).map((l) => l.replace(/^\s*([-*•]|\[[ x]\])\s*/i, '')))
  }

  return (
    <form onSubmit={submit} className="mt-1 flex items-center gap-3 border-t border-slate-100 px-4">
      <Plus size={18} className="shrink-0 text-slate-300" aria-hidden />
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={onPaste}
        placeholder="Adicionar item"
        aria-label="Adicionar item"
        enterKeyHint="enter"
        className="min-h-12 w-full bg-transparent text-base text-slate-700 placeholder:text-slate-400 focus:outline-none sm:text-sm"
      />
      {text.trim() && (
        <button
          type="submit"
          className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-slate-900 hover:bg-slate-100"
        >
          Adicionar
        </button>
      )}
    </form>
  )
}

function ItemRow({ item, categoryId, toast }: { item: ChecklistItem; categoryId: string; toast: ShowToast }) {
  const [editing, setEditing] = useState(false)
  const toggle = useToggleItem(categoryId)
  const rename = useRenameItem()
  const remove = useDeleteItem(categoryId)
  const restore = useRestoreItem()
  const pending = item.id.startsWith('tmp-')

  function handleDelete() {
    remove.mutate(item)
    toast({ message: 'Item excluído', actionLabel: 'Desfazer', onAction: () => restore.mutate(item) })
  }

  if (editing) {
    return (
      <li className="flex min-h-11 items-center gap-3 px-2">
        <CheckMark checked={item.completed} />
        <InlineEdit
          value={item.title}
          onSave={(title) => {
            rename.mutate({ id: item.id, title })
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    )
  }

  return (
    <li className={`group flex items-center rounded-lg transition-colors hover:bg-slate-50 ${pending ? 'opacity-60' : ''}`}>
      <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 px-2 py-2">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={item.completed}
          disabled={pending}
          onChange={(e) => toggle.mutate({ id: item.id, completed: e.target.checked })}
        />
        <CheckMark checked={item.completed} />
        <span
          className={`flex-1 text-[15px] leading-snug transition-colors sm:text-sm ${
            item.completed ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-700'
          }`}
        >
          {item.title}
        </span>
      </label>
      {!pending && (
        <ActionMenu
          label={`Ações de ${item.title}`}
          className="opacity-100 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
          items={[
            { label: 'Editar', icon: Pencil, onSelect: () => setEditing(true) },
            { label: 'Excluir', icon: Trash2, danger: true, onSelect: handleDelete },
          ]}
        />
      )}
    </li>
  )
}

function InlineEdit({ value, onSave, onCancel }: { value: string; onSave: (v: string) => void; onCancel: () => void }) {
  const [text, setText] = useState(value)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.select(), [])

  const commit = () => (text.trim() && text.trim() !== value ? onSave(text.trim()) : onCancel())

  return (
    <input
      ref={ref}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit()
        if (e.key === 'Escape') onCancel()
      }}
      enterKeyHint="done"
      className="min-h-9 w-full flex-1 rounded-md border border-slate-300 px-2 text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200 sm:text-sm"
    />
  )
}

function CategoryModal({
  category,
  onClose,
  onCreated,
}: {
  category?: RoutineCategory
  onClose: () => void
  onCreated: (c: RoutineCategory) => void
}) {
  const [name, setName] = useState(category?.name ?? '')
  const [color, setColor] = useState<string>(category?.color ?? 'blue')
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const saving = create.isPending || update.isPending

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    if (category) {
      update.mutate({ id: category.id, name: name.trim(), color }, { onSuccess: onClose })
    } else {
      create.mutate(
        { name: name.trim(), color },
        {
          onSuccess: (c) => {
            onCreated(c)
            onClose()
          },
        },
      )
    }
  }

  return (
    <Modal title={category ? 'Editar categoria' : 'Nova categoria'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Nome">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder="Ex: Manhã, Trabalho, Casa"
            className="min-h-11 text-base sm:text-sm"
          />
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-xs font-medium text-slate-500">Cor</legend>
          <div className="flex flex-wrap gap-3">
            {CATEGORY_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Cor ${c}`}
                aria-pressed={color === c}
                className={`flex h-10 w-10 items-center justify-center rounded-full ${DOT[c]} ring-offset-2 transition ${
                  color === c ? 'ring-2 ring-slate-900' : 'opacity-60 hover:opacity-100'
                }`}
              >
                {color === c && <Check size={16} strokeWidth={3} className="text-white" />}
              </button>
            ))}
          </div>
        </fieldset>
        {(create.error || update.error) && (
          <p className="text-sm text-red-600">{(create.error ?? update.error)?.message}</p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" className="min-h-11 sm:min-h-0" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" className="min-h-11 sm:min-h-0" disabled={saving || !name.trim()}>
            {category ? 'Salvar' : 'Criar categoria'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
