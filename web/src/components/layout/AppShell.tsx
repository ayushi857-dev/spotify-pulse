import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AudioWaveform, Globe2, Info, LayoutDashboard, Layers, ListMusic, Menu, Mic2, Search, Table2, Users, X } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { ErrorState, PageSkeleton, cx } from '../ui/primitives'
import { PulseMark } from './Logo'
import { fmtStreams } from '../../lib/format'

export const NAV = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/tracks', label: 'Track Explorer', icon: ListMusic },
  { to: '/artists', label: 'Artist Intelligence', icon: Mic2 },
  { to: '/genres', label: 'Genre Insights', icon: Layers },
  { to: '/global', label: 'Global Trends', icon: Globe2 },
  { to: '/patterns', label: 'Listening Patterns', icon: AudioWaveform },
  { to: '/collaboration', label: 'Collaboration Analysis', icon: Users },
  { to: '/explorer', label: 'Data Explorer', icon: Table2 },
  { to: '/about', label: 'About', icon: Info },
] as const

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) => cx('group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors', isActive ? 'bg-white/10 text-fg' : 'text-muted hover:bg-white/6 hover:text-fg')}
        >
          {({ isActive }) => (
            <>
              {isActive && <motion.span layoutId="nav-active" className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-brand" />}
              <Icon size={19} className={cx('transition-colors', isActive ? 'text-brand' : 'text-faint group-hover:text-fg')} />
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

function Brand() {
  return (
    <NavLink to="/" className="flex items-center gap-2.5 rounded-xl px-1" aria-label="Spotify Pulse home">
      <PulseMark size={34} />
      <span className="text-lg font-extrabold tracking-tight">Spotify Pulse</span>
    </NavLink>
  )
}

/** Jump straight to an artist from anywhere. */
function ArtistJump() {
  const { artists } = useData()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const nav = useNavigate()
  const box = useRef<HTMLDivElement>(null)
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    return artists.filter((a) => a.name.toLowerCase().includes(s)).sort((a, b) => b.total - a.total).slice(0, 6)
  }, [q, artists])

  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])
  useEffect(() => setActive(0), [q])

  const go = (id: string) => { nav(`/artists?id=${encodeURIComponent(id)}`); setQ(''); setOpen(false) }
  return (
    <div ref={box} className="relative w-full max-w-sm">
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
      <input
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, matches.length - 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
          else if (e.key === 'Enter' && matches[active]) go(matches[active].id)
          else if (e.key === 'Escape') setOpen(false)
        }}
        placeholder="Jump to an artist"
        aria-label="Jump to an artist"
        role="combobox"
        aria-expanded={open && matches.length > 0}
        aria-controls="jump-list"
        className="h-10 w-full rounded-full border border-white/10 bg-white/6 pl-10 pr-4 text-sm outline-none placeholder:text-faint focus:border-brand/60 focus:bg-white/8"
      />
      {open && q.trim() && (
        <ul id="jump-list" role="listbox" className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-[#181a1b] shadow-2xl">
          {matches.length === 0 && <li className="px-4 py-3 text-sm text-faint">No artist named “{q.trim()}”</li>}
          {matches.map((a, i) => (
            <li key={a.id} role="option" aria-selected={i === active}>
              <button type="button" onMouseEnter={() => setActive(i)} onClick={() => go(a.id)} className={cx('flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm', i === active && 'bg-white/8')}>
                <span className="truncate font-semibold">{a.name}</span>
                <span className="num shrink-0 text-xs text-muted">{a.genre} · {fmtStreams(a.total)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function AppShell() {
  const [drawer, setDrawer] = useState(false)
  const { status, error, reload } = useData()
  const loc = useLocation()

  useEffect(() => { setDrawer(false); window.scrollTo({ top: 0 }) }, [loc.pathname])
  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawer(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [drawer])

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[272px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:font-bold focus:text-ink">Skip to content</a>

      <aside className="sticky top-0 hidden h-screen flex-col gap-8 border-r border-white/8 bg-black/30 p-5 backdrop-blur-xl lg:flex">
        <Brand />
        <NavList />
        <p className="mt-auto text-xs leading-relaxed text-faint">An independent analytics project. Not affiliated with or endorsed by Spotify AB.</p>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/8 bg-ink/75 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-10">
          <button type="button" className="grid size-10 place-items-center rounded-full hover:bg-white/10 lg:hidden" aria-label="Open navigation" aria-expanded={drawer} onClick={() => setDrawer(true)}><Menu size={22} /></button>
          <div className="lg:hidden"><PulseMark size={28} /></div>
          {status === 'ready' ? <ArtistJump /> : <div className="h-10 w-full max-w-sm" />}
        </header>

        <AnimatePresence>
          {drawer && (
            <>
              <motion.div className="fixed inset-0 z-40 bg-black/70 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
              <motion.div role="dialog" aria-modal="true" aria-label="Navigation" className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-6 border-r border-white/10 bg-[#0f1011] p-5 lg:hidden" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.22 }}>
                <div className="flex items-center justify-between"><Brand /><button type="button" aria-label="Close navigation" className="grid size-9 place-items-center rounded-full hover:bg-white/10" onClick={() => setDrawer(false)}><X size={20} /></button></div>
                <NavList onNavigate={() => setDrawer(false)} />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <main id="main" className="mx-auto w-full max-w-[1400px] px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:pt-8">
          {status === 'loading' && <PageSkeleton />}
          {status === 'error' && <ErrorState message={error ?? 'Unknown error'} onRetry={reload} />}
          {status === 'ready' && (
            <Suspense fallback={<PageSkeleton />}>
              <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
                <Outlet />
              </motion.div>
            </Suspense>
          )}
        </main>
      </div>
    </div>
  )
}
