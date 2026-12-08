import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { cx } from './primitives'

export function MultiSelect({ label, options, value, onChange, searchable = true }: {
  label: string; options: string[]; value: string[]; onChange: (v: string[]) => void; searchable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const shown = useMemo(() => options.filter((o) => o.toLowerCase().includes(q.toLowerCase())), [options, q])
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cx('flex h-10 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left text-sm transition-colors', value.length ? 'border-brand/50 bg-brand/10' : 'border-white/10 bg-white/5 hover:bg-white/8')}
      >
        <span className="truncate"><span className="text-muted">{label}</span>{value.length > 0 && <span className="ml-2 font-semibold text-brand">{value.length === 1 ? value[0] : `${value.length} selected`}</span>}</span>
        <ChevronDown size={16} className={cx('shrink-0 text-faint transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute z-40 mt-2 w-64 max-w-[85vw] rounded-xl border border-white/10 bg-[#181a1b] p-2 shadow-2xl">
          {searchable && options.length > 8 && (
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${label.toLowerCase()}`} aria-label={`Search ${label}`} className="mb-2 h-9 w-full rounded-lg bg-white/8 px-3 text-sm outline-none placeholder:text-faint focus:ring-2 focus:ring-brand/60" />
          )}
          <ul id={id} role="listbox" aria-multiselectable aria-label={label} className="max-h-64 overflow-y-auto">
            {shown.map((o) => {
              const on = value.includes(o)
              return (
                <li key={o} role="option" aria-selected={on}>
                  <button type="button" onClick={() => toggle(o)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-white/8">
                    <span className={cx('grid size-4 shrink-0 place-items-center rounded border', on ? 'border-brand bg-brand text-ink' : 'border-white/25')}>{on && <Check size={12} strokeWidth={3} />}</span>
                    <span className="truncate">{o}</span>
                  </button>
                </li>
              )
            })}
            {!shown.length && <li className="px-3 py-4 text-center text-sm text-faint">No matches</li>}
          </ul>
          {value.length > 0 && (
            <button type="button" onClick={() => onChange([])} className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-muted hover:bg-white/8 hover:text-fg"><X size={12} />Clear {label.toLowerCase()}</button>
          )}
        </div>
      )}
    </div>
  )
}
