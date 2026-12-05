// Peças de interface da Rotina: checkbox de toque, menu de ações e aviso com "Desfazer".
import { Check, MoreHorizontal, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export const DOT: Record<string, string> = {
  slate: 'bg-slate-400',
  blue: 'bg-blue-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  violet: 'bg-violet-500',
}

/** Visual do checkbox (o input real fica no <label> que envolve a linha inteira). */
export function CheckMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md border-2 transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-slate-400 peer-focus-visible:ring-offset-2 ${
        checked ? 'scale-100 border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-transparent'
      }`}
    >
      <Check size={14} strokeWidth={3} />
    </span>
  )
}

export type MenuItem = {
  label: string
  icon: LucideIcon
  onSelect: () => void
  danger?: boolean
  disabled?: boolean
}

/** Botão "⋯" com lista de ações. Funciona com toque, mouse e teclado. */
export function ActionMenu({ items, label, className = '' }: { items: MenuItem[]; label: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-slate-400"
      >
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-10 z-40 min-w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {items.map(({ label, icon: Icon, onSelect, danger, disabled }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              disabled={disabled}
              onClick={() => {
                setOpen(false)
                onSelect()
              }}
              className={`flex min-h-11 w-full items-center gap-3 px-4 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-40 ${
                danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

type ToastData = { id: number; message: string; actionLabel?: string; onAction?: () => void }

/** Aviso temporário no rodapé (ex.: "Item excluído · Desfazer"). */
export function useToast() {
  const [toast, setToast] = useState<ToastData | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((t: Omit<ToastData, 'id'>) => {
    window.clearTimeout(timer.current)
    setToast({ ...t, id: Date.now() })
    timer.current = window.setTimeout(() => setToast(null), 5000)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const node: ReactNode = toast && (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
      <div
        role="status"
        key={toast.id}
        className="pointer-events-auto flex items-center gap-4 rounded-xl bg-slate-900 py-2 pl-4 pr-2 text-sm text-white shadow-lg"
      >
        <span>{toast.message}</span>
        {toast.onAction && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.()
              setToast(null)
            }}
            className="min-h-9 rounded-lg px-3 font-semibold text-amber-300 hover:bg-white/10"
          >
            {toast.actionLabel ?? 'Desfazer'}
          </button>
        )}
      </div>
    </div>
  )

  return { show, node }
}
