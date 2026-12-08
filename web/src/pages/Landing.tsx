import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, AudioWaveform, Globe2, Layers, Mic2, ShieldCheck, Table2, Users } from 'lucide-react'
import { useData } from '../context/DataContext'
import { PulseMark } from '../components/layout/Logo'
import { ErrorState, Skeleton } from '../components/ui/primitives'
import { fmtInt, fmtStreams } from '../lib/format'
import { summarize } from '../lib/stats'

const FEATURES = [
  { to: '/overview', icon: AudioWaveform, title: 'Overview', body: 'Totals, top artists, genre share and how streams are distributed.' },
  { to: '/artists', icon: Mic2, title: 'Artist Intelligence', body: 'Rank, percentile and similar artists for any act in the dataset.' },
  { to: '/genres', icon: Layers, title: 'Genre Insights', body: 'Which genres earn the most, and which punch above their artist count.' },
  { to: '/global', icon: Globe2, title: 'Global Trends', body: 'Countries, languages and debut generations side by side.' },
  { to: '/collaboration', icon: Users, title: 'Collaboration Analysis', body: 'Solo against collaborative streams, plus a correlation matrix.' },
  { to: '/explorer', icon: Table2, title: 'Data Explorer', body: 'Filter, sort and export every record to CSV.' },
]

/** Bars are real artists: the biggest sit in the middle and the rest fan out on both sides. */
function HeroPulse() {
  const { artists } = useData()
  const [hover, setHover] = useState<number | null>(null)
  const bars = useMemo(() => {
    const top = [...artists].sort((a, b) => b.total - a.total).slice(0, 61)
    const max = Math.sqrt(top[0].total)
    const placed: typeof top = []
    top.forEach((a, i) => { if (i % 2 === 0) placed.push(a); else placed.unshift(a) })
    return placed.map((a) => ({ a, h: 10 + (Math.sqrt(a.total) / max) * 90 }))
  }, [artists])
  const active = hover != null ? bars[hover] : null
  return (
    <div className="relative">
      <div className="flex h-56 items-end justify-center gap-[3px] sm:h-72 sm:gap-1" role="img" aria-label="Bars for the 61 artists with the most streams, tallest in the middle">
        {bars.map((b, i) => (
          <motion.button key={b.a.id} type="button" aria-label={`${b.a.name}, ${fmtStreams(b.a.total)} streams`}
            initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.7, delay: 0.15 + Math.abs(i - bars.length / 2) * 0.012, ease: [0.22, 1, 0.36, 1] }}
            style={{ height: `${b.h}%`, transformOrigin: 'bottom' }}
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
            className={`min-w-[3px] flex-1 rounded-full transition-colors duration-150 ${hover === i ? 'bg-white' : 'bg-brand/80 hover:bg-white'}`} />
        ))}
      </div>
      <div className="mt-4 h-12 text-center" aria-live="polite">
        {active ? (<><p className="text-lg font-bold">{active.a.name}</p><p className="num text-sm text-muted">{fmtStreams(active.a.total, 1)} streams · {active.a.genre}</p></>) : <p className="pt-3 text-sm text-faint">Each bar is a real artist from the dataset. Hover to see who.</p>}
      </div>
    </div>
  )
}

export default function Landing() {
  const { status, artists, error, reload } = useData()
  const s = useMemo(() => (artists.length ? summarize(artists) : null), [artists])

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Spotify Pulse home"><PulseMark size={34} /><span className="text-lg font-extrabold tracking-tight">Spotify Pulse</span></Link>
        <nav aria-label="Landing" className="flex items-center gap-1 sm:gap-3 text-sm font-semibold">
          <Link to="/about" className="rounded-full px-3 py-2 text-muted hover:text-fg">About the data</Link>
          <Link to="/overview" className="rounded-full bg-fg px-4 py-2 text-ink transition-transform hover:scale-105">Open dashboard</Link>
        </nav>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8">
        <section className="pb-16 pt-10 sm:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-[40px] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              {s ? <>{fmtInt(s.artists)} artists and {fmtStreams(s.total, 1)} streams, ready to explore</> : <>Explore how artists perform on streaming</>}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">Spotify Pulse turns an artist-level streaming dataset into filters, rankings and comparisons you can click through. Every number comes from the data, and what the data cannot answer is labelled.</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/overview" className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand px-7 text-[15px] font-bold text-ink shadow-glow transition-transform hover:scale-105">Open the dashboard <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></Link>
              <Link to="/artists" className="inline-flex h-12 items-center rounded-full border border-white/25 px-7 text-[15px] font-bold hover:border-white hover:bg-white/5">Look up an artist</Link>
            </div>
          </div>

          <div className="mt-14">
            {status === 'loading' && <Skeleton className="h-72 rounded-2xl" />}
            {status === 'error' && <ErrorState message={error ?? 'Unknown error'} onRetry={reload} />}
            {status === 'ready' && artists.length > 0 && <HeroPulse />}
          </div>

          {s && (
            <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-6 border-y border-white/10 py-6 text-center sm:grid-cols-4">
              {[['Artists', fmtInt(s.artists)], ['Genres', fmtInt(s.genres)], ['Countries', fmtInt(s.countries)], ['Languages', fmtInt(s.languages)]].map(([k, v]) => (
                <div key={k}><dd className="num text-3xl font-extrabold tracking-tight">{v}</dd><dt className="mt-1 text-sm text-muted">{k}</dt></div>
              ))}
            </dl>
          )}
        </section>

        <section className="pb-16" aria-labelledby="explore">
          <h2 id="explore" className="text-3xl font-extrabold tracking-tight">Pick a way in</h2>
          <p className="mt-2 max-w-xl text-muted">Filters set on one page carry over to the next, so you can narrow to a genre and keep digging.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ to, icon: Icon, title, body }) => (
              <Link key={to} to={to} className="glass group rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:bg-white/[0.07]">
                <Icon size={22} className="text-brand" />
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-16 grid gap-8 rounded-3xl border border-white/10 bg-gradient-to-br from-brand/10 to-transparent p-7 sm:p-10 lg:grid-cols-[1fr_1.2fr]" aria-labelledby="honest">
          <div>
            <ShieldCheck size={26} className="text-brand" />
            <h2 id="honest" className="mt-4 text-3xl font-extrabold tracking-tight">Clear about what the data can say</h2>
            <p className="mt-3 text-muted">The dataset has one row per artist. It does not have tracks, dates, listeners or revenue. Where a page would normally need them, it says so and shows the nearest real measure instead.</p>
            <Link to="/about" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">Read the validation report <ArrowRight size={16} /></Link>
          </div>
          <ul className="space-y-3 text-[15px]">
            {['Track-level views use lead and feature stream roles', 'Trend views compare debut cohorts, since there are no stream dates', 'Listening patterns describe how streams are mixed, not how people listen', 'Country charts show where artists come from, not where streams happen'].map((t) => (
              <li key={t} className="flex gap-3 rounded-xl bg-black/25 px-4 py-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />{t}</li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-white/8 py-8 text-center text-xs text-faint">An independent analytics project. Not affiliated with or endorsed by Spotify AB.</footer>
    </div>
  )
}
