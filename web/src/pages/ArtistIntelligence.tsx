import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { GitCompare, Search, X } from 'lucide-react'
import { useData } from '../context/DataContext'
import { FilterBar } from '../components/layout/FilterBar'
import { Badge, Button, Card, KpiCard, PageHeader, Segmented, Note, EmptyState, cx } from '../components/ui/primitives'
import { NoRows } from '../components/ui/NoRows'
import { ChartCard } from '../components/charts/ChartCard'
import { HBar } from '../components/charts/common'
import { ChartTip } from '../components/charts/ChartTip'
import { ANIM, AXIS, BRAND, GRID, MUTED_BAR, VIOLET } from '../components/charts/theme'
import { DataTable, type Column } from '../components/ui/DataTable'
import { fmtInt, fmtPct, fmtStreams } from '../lib/format'
import { median, percentileRank, present } from '../lib/stats'
import type { Artist, Num } from '../lib/types'

type MetricKey = 'total' | 'lead' | 'feature' | 'solo' | 'collab'
const METRICS: { key: MetricKey; label: string }[] = [
  { key: 'total', label: 'Total' }, { key: 'lead', label: 'Lead' }, { key: 'feature', label: 'Feature' }, { key: 'solo', label: 'Solo' }, { key: 'collab', label: 'Collaborative' },
]

function ArtistPicker({ label, onPick, exclude }: { label: string; onPick: (a: Artist) => void; exclude?: string }) {
  const { artists } = useData()
  const [q, setQ] = useState('')
  const found = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    return artists.filter((a) => a.id !== exclude && a.name.toLowerCase().includes(s)).sort((a, b) => b.total - a.total).slice(0, 8)
  }, [q, artists, exclude])
  return (
    <div>
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={label} aria-label={label} className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 text-sm outline-none placeholder:text-faint focus:border-brand/60" />
      </div>
      {q.trim() && (
        <ul className="mt-2 divide-y divide-white/6 overflow-hidden rounded-xl border border-white/10">
          {found.length === 0 && <li className="px-3 py-3 text-sm text-faint">No artist matches “{q.trim()}”.</li>}
          {found.map((a) => (
            <li key={a.id}><button type="button" onClick={() => { onPick(a); setQ('') }} className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-white/8"><span className="truncate font-semibold">{a.name}</span><span className="num shrink-0 text-xs text-muted">{a.genre} · {fmtStreams(a.total)}</span></button></li>
          ))}
        </ul>
      )}
    </div>
  )
}

function SplitBar({ aLabel, bLabel, a, b, aColor = BRAND, bColor = VIOLET }: { aLabel: string; bLabel: string; a: Num; b: Num; aColor?: string; bColor?: string }) {
  if (!present(a) || !present(b) || a + b <= 0) return <p className="text-sm text-faint">{aLabel} and {bLabel} are not available for this artist.</p>
  const pa = (a / (a + b)) * 100
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-white/8" role="img" aria-label={`${aLabel} ${pa.toFixed(1)} percent, ${bLabel} ${(100 - pa).toFixed(1)} percent`}>
        <div style={{ width: `${pa}%`, background: aColor }} className="transition-all duration-500" />
        <div style={{ width: `${100 - pa}%`, background: bColor, marginLeft: 2 }} className="transition-all duration-500" />
      </div>
      <div className="mt-2 flex justify-between text-[13px]">
        <span><span className="font-bold" style={{ color: aColor }}>{fmtPct(pa)}</span> <span className="text-muted">{aLabel} · {fmtStreams(a)}</span></span>
        <span className="text-right"><span className="font-bold" style={{ color: bColor }}>{fmtPct(100 - pa)}</span> <span className="text-muted">{bLabel} · {fmtStreams(b)}</span></span>
      </div>
    </div>
  )
}

export default function ArtistIntelligence() {
  const { artists, rows } = useData()
  const [params, setParams] = useSearchParams()
  const [metric, setMetric] = useState<MetricKey>('total')

  const byTotal = useMemo(() => [...artists].sort((a, b) => b.total - a.total), [artists])
  const idParam = params.get('id')
  const artist = artists.find((a) => a.id === idParam) ?? (idParam ? null : byTotal[0])
  const other = artists.find((a) => a.id === params.get('vs')) ?? null
  const select = (a: Artist) => setParams((p) => { const n = new URLSearchParams(p); n.set('id', a.id); if (n.get('vs') === a.id) n.delete('vs'); return n }, { replace: true })
  const setVs = (a: Artist | null) => setParams((p) => { const n = new URLSearchParams(p); if (a) n.set('vs', a.id); else n.delete('vs'); return n }, { replace: true })

  const sortedBy = useMemo(() => {
    const out = {} as Record<MetricKey, number[]>
    for (const m of METRICS) out[m.key] = artists.map((a) => a[m.key]).filter(present).sort((x, y) => x - y)
    return out
  }, [artists])

  const profile = useMemo(() => {
    if (!artist) return null
    const rankIn = (list: Artist[]) => [...list].sort((a, b) => b.total - a.total).findIndex((a) => a.id === artist.id) + 1
    const genreList = artists.filter((a) => a.genre === artist.genre)
    const countryList = artists.filter((a) => a.country === artist.country)
    const similar = genreList.filter((a) => a.id !== artist.id).map((a) => ({
      a, d: Math.abs(Math.log(a.total) - Math.log(artist.total)) + (present(a.collabPct) && present(artist.collabPct) ? Math.abs(a.collabPct - artist.collabPct) / 100 : 0.5),
    })).sort((x, y) => x.d - y.d).slice(0, 6).map((x) => x.a)
    return {
      rank: rankIn(artists), genreRank: rankIn(genreList), genreCount: genreList.length, countryRank: rankIn(countryList), countryCount: countryList.length,
      pct: percentileRank(sortedBy.total, artist.total), genreMedian: median(genreList.map((a) => a.total)) ?? 0,
      genreMean: genreList.reduce((s, a) => s + a.total, 0) / genreList.length, overallMedian: median(artists.map((a) => a.total)) ?? 0, similar,
    }
  }, [artist, artists, sortedBy])

  const radar = useMemo(() => METRICS.map((m) => ({
    metric: m.label,
    a: artist && present(artist[m.key]) ? Math.round(percentileRank(sortedBy[m.key], artist[m.key] as number)) : 0,
    b: other && present(other[m.key]) ? Math.round(percentileRank(sortedBy[m.key], other[m.key] as number)) : 0,
  })), [artist, other, sortedBy])

  const leaderboard = useMemo(() => [...rows].filter((r) => present(r[metric])).sort((a, b) => (b[metric] as number) - (a[metric] as number)), [rows, metric])
  const leaderCols: Column<Artist>[] = [
    { key: 'rank', header: '#', render: (a) => <span className="num text-faint">{leaderboard.indexOf(a) + 1}</span> },
    { key: 'name', header: 'Artist', render: (a) => <span className="font-semibold">{a.name}</span>, sortValue: (a) => a.name },
    { key: 'genre', header: 'Genre', render: (a) => a.genre, sortValue: (a) => a.genre, hideBelow: 'sm' },
    { key: 'country', header: 'Country', render: (a) => a.country, sortValue: (a) => a.country, hideBelow: 'md' },
    { key: 'value', header: METRICS.find((m) => m.key === metric)!.label + ' streams', align: 'right', render: (a) => fmtStreams(a[metric]), sortValue: (a) => a[metric] },
  ]

  return (
    <>
      <PageHeader title="Artist Intelligence" description="Open any artist to see where they rank, how their streams are made up, and who looks most similar." />

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit p-4">
          <h2 className="mb-3 text-sm font-bold">Find an artist</h2>
          <ArtistPicker label="Search all artists" onPick={select} />
          <p className="mb-2 mt-4 text-xs font-semibold text-muted">Biggest by total streams</p>
          <div className="flex flex-wrap gap-1.5">
            {byTotal.slice(0, 10).map((a) => <button key={a.id} onClick={() => select(a)} className={cx('rounded-full border px-3 py-1 text-[13px] transition-colors', artist?.id === a.id ? 'border-brand bg-brand/15 text-brand' : 'border-white/10 text-muted hover:border-white/30 hover:text-fg')}>{a.name}</button>)}
          </div>
        </Card>

        {!artist || !profile ? (
          <EmptyState title="We could not find that artist" body="The link points to an artist that is not in the dataset. Search above or pick one of the biggest artists." />
        ) : (
          <div className="min-w-0 space-y-4">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{artist.name}</h2>
                  <div className="mt-3 flex flex-wrap gap-2"><Badge tone="brand">{artist.genre}</Badge><Badge>{artist.country}</Badge><Badge>{artist.language}</Badge><Badge>{artist.type}</Badge><Badge>{artist.sex}</Badge>{artist.debut != null && <Badge>Debut {artist.debut}</Badge>}</div>
                </div>
                {other ? <Button variant="outline" size="sm" onClick={() => setVs(null)}><X size={14} />Stop comparing with {other.name}</Button> : null}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiCard accent label="Total streams" value={artist.total} format={(n) => fmtStreams(n, 2)} hint={`Rank ${profile.rank} of ${fmtInt(artists.length)}`} />
                <KpiCard label="Percentile" value={profile.pct} format={(n) => `${n.toFixed(0)}th`} hint="Streams at or below this artist" />
                <KpiCard label={`Rank in ${artist.genre}`} text={`#${profile.genreRank}`} hint={`of ${profile.genreCount} artists`} />
                <KpiCard label={`Rank in ${artist.country}`} text={`#${profile.countryRank}`} hint={`of ${profile.countryCount} ${profile.countryCount === 1 ? 'artist' : 'artists'}`} />
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div><h3 className="mb-2 text-sm font-bold">Lead and feature</h3><SplitBar aLabel="As lead" bLabel="As feature" a={artist.lead} b={artist.feature} /></div>
                <div><h3 className="mb-2 text-sm font-bold">Solo and collaborative</h3><SplitBar aLabel="Solo" bLabel="Collaborative" a={artist.solo} b={artist.collab} /></div>
              </div>
            </Card>

            <div className="grid gap-4 xl:grid-cols-2">
              <ChartCard title="Against the benchmarks" subtitle={`Total streams for ${artist.name} versus ${artist.genre} and the full dataset.`} height={240}
                table={{ headers: ['Group', 'Total streams (M)'], rows: [[artist.name, artist.total], [`${artist.genre} average`, profile.genreMean], [`${artist.genre} median`, profile.genreMedian], ['All artists median', profile.overallMedian]] }}>
                <HBar yWidth={132} format={(n) => fmtStreams(n, 0)} color={(d) => (d.name === artist.name ? BRAND : MUTED_BAR)}
                  data={[{ name: artist.name, value: artist.total }, { name: `${artist.genre} average`, value: profile.genreMean }, { name: `${artist.genre} median`, value: profile.genreMedian }, { name: 'All artists median', value: profile.overallMedian }]} />
              </ChartCard>

              <Card className="flex flex-col p-5">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div><h3 className="text-base font-bold">Percentile profile</h3><p className="mt-1 text-[13px] text-muted">Where the artist ranks among all artists on each stream type.</p></div>
                </div>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radar} outerRadius="72%">
                      <PolarGrid stroke={GRID} /><PolarAngleAxis dataKey="metric" tick={AXIS} /><PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar name={artist.name} dataKey="a" stroke={BRAND} fill={BRAND} fillOpacity={0.28} {...ANIM} />
                      {other && <Radar name={other.name} dataKey="b" stroke={VIOLET} fill={VIOLET} fillOpacity={0.22} {...ANIM} />}
                      {other && <Legend wrapperStyle={{ fontSize: 12, color: '#9ba4a0' }} />}
                      <Tooltip content={<ChartTip format={(v) => `${v}th percentile`} />} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                {!other && (<div className="mt-2"><p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted"><GitCompare size={13} />Compare with another artist</p><ArtistPicker label="Search an artist to compare" exclude={artist.id} onPick={setVs} /></div>)}
              </Card>
            </div>

            <Card className="p-5">
              <h3 className="text-base font-bold">Most similar artists in {artist.genre}</h3>
              <p className="mb-3 mt-1 text-[13px] text-muted">Closest by total streams and collaborative share. A simple distance, not a recommendation model.</p>
              {profile.similar.length === 0 ? <p className="text-sm text-faint">{artist.name} is the only {artist.genre} artist in the dataset.</p> : (
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {profile.similar.map((a) => (
                    <button key={a.id} onClick={() => select(a)} className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3 text-left transition-colors hover:border-brand/40 hover:bg-white/[0.07]">
                      <span className="truncate font-semibold">{a.name}</span><span className="num shrink-0 text-sm text-muted">{fmtStreams(a.total)}</span>
                    </button>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>

      <section className="mt-10" aria-labelledby="board">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div><h2 id="board" className="text-2xl font-extrabold tracking-tight">Artist leaderboard</h2><p className="mt-1 text-sm text-muted">Ranks the artists that match the filters. Select a row to open that artist.</p></div>
          <Segmented label="Rank by" value={metric} onChange={setMetric} options={METRICS.map((m) => ({ value: m.key, label: m.label }))} />
        </div>
        <FilterBar />
        {!leaderboard.length ? <NoRows /> : (
          <Card className="p-4"><DataTable caption="Artist leaderboard" rows={leaderboard} rowKey={(a) => a.id} columns={leaderCols} pageSize={10} onRowClick={(a) => { select(a); window.scrollTo({ top: 0, behavior: 'smooth' }) }} /></Card>
        )}
        <div className="mt-3"><Note>Percentiles and ranks in the profile always use all {fmtInt(artists.length)} artists. The leaderboard follows your filters.</Note></div>
      </section>
    </>
  )
}
