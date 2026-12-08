import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ChevronDown, DatabaseZap, SearchX, Info } from 'lucide-react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export function Card({ children, className, as: Tag = 'section', ...rest }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article' } & React.HTMLAttributes<HTMLElement>) {
  return <Tag className={cx('glass rounded-2xl', className)} {...rest}>{children}</Tag>
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx('skeleton', className)} />
}

export function Button({ variant = 'ghost', size = 'md', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'outline'; size?: 'sm' | 'md' }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none active:scale-[.97] select-none whitespace-nowrap'
  const sizes = { sm: 'h-8 px-3.5 text-[13px]', md: 'h-10 px-5 text-sm' }
  const variants = {
    primary: 'bg-brand text-ink hover:bg-[#3ef07a] hover:scale-[1.03] shadow-[0_6px_24px_-6px_rgba(30,215,96,.6)]',
    outline: 'border border-white/20 text-fg hover:border-white/60 hover:bg-white/5',
    ghost: 'text-muted hover:text-fg hover:bg-white/8',
  }
  return <button type="button" className={cx(base, sizes[size], variants[variant], className)} {...p} />
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'brand' | 'warn' | 'violet' }) {
  const tones = {
    neutral: 'bg-white/8 text-muted',
    brand: 'bg-brand/15 text-brand',
    warn: 'bg-amber/15 text-[#f0b429]',
    violet: 'bg-violet/15 text-violet',
  }
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone])}>{children}</span>
}

export function PageHeader({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">{description}</p>
      </div>
      {children}
    </header>
  )
}

/** Counts up to the value once; respects reduced motion. */
export function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(value)
  const prev = useRef(value)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = prev.current
    prev.current = value
    if (reduce || from === value) { setShown(value); return }
    let raf = 0
    const start = performance.now()
    const dur = 650
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      setShown(from + (value - from) * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <span className="num">{format(shown)}</span>
}

export function KpiCard({ label, value, format, text, hint, icon, accent }: {
  label: string; value?: number | null; format?: (n: number) => string; text?: string; hint?: string; icon?: ReactNode; accent?: boolean
}) {
  return (
    <Card as="div" className={cx('group relative overflow-hidden p-5 transition-colors hover:bg-white/[0.06]', accent && 'ring-1 ring-brand/30')}>
      <div className="flex items-center justify-between text-muted">
        <span className="text-[13px] font-medium">{label}</span>
        {icon && <span className="text-faint group-hover:text-brand transition-colors">{icon}</span>}
      </div>
      <div className="mt-3 truncate text-[28px] font-extrabold leading-none tracking-tight" title={text}>
        {text != null ? text : value != null && format ? <CountUp value={value} format={format} /> : <span className="text-faint">n/a</span>}
      </div>
      {hint && <p className="mt-2 truncate text-xs text-faint" title={hint}>{hint}</p>}
    </Card>
  )
}

export function EmptyState({ title = 'No artists match these filters', body = 'Widen or reset the filters to see results again.', action }: { title?: string; body?: string; action?: ReactNode }) {
  return (
    <div role="status" className="grid place-items-center rounded-2xl border border-dashed border-white/12 px-6 py-14 text-center">
      <SearchX className="mb-3 text-faint" size={30} />
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="mx-auto grid max-w-lg place-items-center rounded-2xl border border-rose/30 bg-rose/5 px-6 py-12 text-center">
      <DatabaseZap className="mb-3 text-rose" size={32} />
      <h2 className="text-xl font-bold">The data could not be loaded</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      {onRetry && <Button variant="primary" className="mt-5" onClick={onRetry}>Try again</Button>}
    </div>
  )
}

/** Explains a metric the dataset cannot provide, and says what the page shows instead. */
/** A small, click-to-open badge explaining what this page's data cannot show. Replaces a full banner so the page stays uncluttered. */
export function Unavailable({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div ref={root} className="relative mb-6 inline-block">
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`${title}. Select to read more.`}
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.03 }}
        className={cx(
          'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors',
          open ? 'border-amber/60 bg-amber/20 text-[#f0b429]' : 'border-amber/30 bg-amber/[0.08] text-[#f0b429] hover:bg-amber/15',
        )}
      >
        <motion.span
          className="grid place-items-center"
          animate={open ? { rotate: 0 } : { rotate: [0, -10, 10, -6, 0] }}
          transition={open ? { duration: 0.15 } : { duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }}
        >
          <AlertTriangle size={15} />
        </motion.span>
        Data limitation
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="text-faint">
          <ChevronDown size={13} />
        </motion.span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="note"
            aria-label="Data limitation details"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            style={{ transformOrigin: 'top left' }}
            className="absolute left-0 top-full z-30 mt-2 w-[min(88vw,380px)] rounded-2xl border border-amber/30 bg-[#181a1b] p-4 shadow-2xl"
          >
            <p className="flex items-center gap-2 text-sm font-bold text-fg"><AlertTriangle size={15} className="shrink-0 text-[#f0b429]" />{title}</p>
            <div className="mt-2 text-[13px] leading-relaxed text-muted">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2 text-xs leading-relaxed text-faint"><Info size={14} className="mt-0.5 shrink-0" />{children}</p>
  )
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-white/6 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx('rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors', value === o.value ? 'bg-fg text-ink' : 'text-muted hover:text-fg')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading data" className="space-y-6">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-4 w-[28rem] max-w-full" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
      <div className="grid gap-4 lg:grid-cols-2"><Skeleton className="h-80 rounded-2xl" /><Skeleton className="h-80 rounded-2xl" /></div>
    </div>
  )
}
