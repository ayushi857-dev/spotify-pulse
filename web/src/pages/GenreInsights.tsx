import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { useData } from '../context/DataContext'
import { FilterBar } from '../components/layout/FilterBar'
import { Button, Card, KpiCard, PageHeader, Segmented, Note } from '../components/ui/primitives'
import { NoRows } from '../components/ui/NoRows'
import { ChartCard, LegendDot } from '../components/charts/ChartCard'
import { ColumnChart, HBar } from '../components/charts/common'
import { TipRow } from '../components/charts/ChartTip'
import { BRAND, VIOLET } from '../components/charts/theme'
import { DataTable, type Column } from '../components/ui/DataTable'
import { fmtInt, fmtPct, fmtStreams } from '../lib/format'
import { decadeOf, groupBy, sum } from '../lib/stats'
import type { GroupStat } from '../lib/types'

type M = 'total' | 'mean' | 'median' | 'artists'
const LABEL: Record<M, string> = { total: 'Total streams', mean: 'Average per artist', median: 'Median per artist', artists: 'Number of artists' }

export default function GenreInsights() {
  const { rows } = useData()
  const nav = useNavigate()
  const [metric, setMetric] = useState<M>('total')
  const [minArtists, setMinArtists] = useState(1)
  const [picked, setPicked] = useState<string | null>(null)

  const all = useMemo(() => groupBy(rows, (r) => r.genre), [rows])
  const shown = useMemo(() => all.filter((g) => g.artists >= minArtists).sort((a, b) => b[metric] - a[metric]), [all, minArtists, metric])
  const fmt = metric === 'artists' ? fmtInt : (n: number) => fmtStreams(n, 1)
  const grandTotal = sum(all.map((g) => g.total))
  const sel = picked ? all.find((g) => g.name === picked) ?? null : null
  const selRows = useMemo(() => (sel ? rows.filter((r) => r.genre === sel.name) : []), [sel, rows])

  const shareData = useMemo(() => [...all].sort((a, b) => b.artists - a.artists).slice(0, 10).map((g) => ({ name: g.name, artistShare: (g.artists / rows.length) * 100, streamShare: (g.total / grandTotal) * 100 })), [all, rows.length, grandTotal])

  const cols: Column<GroupStat>[] = [
    { key: 'name', header: 'Genre', render: (g) => <button className="font-semibold hover:text-brand" onClick={() => setPicked(g.name)}>{g.name}</button>, sortValue: (g) => g.name },
    { key: 'artists', header: 'Artists', align: 'right', render: (g) => fmtInt(g.artists), sortValue: (g) => g.artists },
    { key: 'total', header: 'Total', align: 'right', render: (g) => fmtStreams(g.total), sortValue: (g) => g.total },
    { key: 'mean', header: 'Average', align: 'right', render: (g) => fmtStreams(g.mean), sortValue: (g) => g.mean },
    { key: 'median', header: 'Median', align: 'right', render: (g) => fmtStreams(g.median), sortValue: (g) => g.median, hideBelow: 'sm' },
    { key: 'share', header: 'Share of streams', align: 'right', render: (g) => fmtPct((g.total / grandTotal) * 100), sortValue: (g) => g.total, hideBelow: 'md' },
    { key: 'top', header: 'Top artist', render: (g) => g.topArtist, sortValue: (g) => g.topArtist, hideBelow: 'lg' },
    { key: 'collab', header: 'Collab share', align: 'right', render: (g) => fmtPct(g.collabShare), sortValue: (g) => g.collabShare, hideBelow: 'lg' },
  ]

  return (
    <>
      <PageHeader title="Genre Insights" description="Compare genres by reach, typical artist size and how concentrated they are. Select a genre to drill into its artists." />
      <FilterBar show={['search', 'country', 'language', 'type', 'sex', 'debut']} />
      {!rows.length ? <NoRows /> : (
        <>
          <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
            <Segmented label="Rank genres by" value={metric} onChange={setMetric} options={(Object.keys(LABEL) as M[]).map((k) => ({ value: k, label: LABEL[k] }))} />
            <label className="flex items-center gap-2 text-sm text-muted">Hide genres with fewer than
              <select value={minArtists} onChange={(e) => setMinArtists(Number(e.target.value))} className="h-9 rounded-lg border border-white/10 bg-white/5 px-2 text-fg">
                {[1, 3, 5, 10].map((n) => <option key={n} value={n} className="bg-[#181a1b]">{n} {n === 1 ? 'artist' : 'artists'}</option>)}
              </select>
            </label>
          </Card>

          {!shown.length ? <NoRows /> : (
            <div className="grid gap-4 lg:grid-cols-5">
              <ChartCard className="lg:col-span-3" title={`${LABEL[metric]} by genre`} subtitle={`Top ${Math.min(15, shown.length)} of ${shown.length} genres. Select a bar to drill down.`} height={Math.max(300, Math.min(15, shown.length) * 28 + 40)}
                table={{ headers: ['Genre', 'Artists', 'Total (M)', 'Average (M)', 'Median (M)'], rows: shown.map((g) => [g.name, g.artists, g.total, g.mean, g.median]) }}>
                <HBar yWidth={118} selected={picked} format={fmt} label={LABEL[metric]} onBarClick={(d) => setPicked(String(d.name))}
                  data={shown.slice(0, 15).map((g) => ({ name: g.name, value: g[metric], artists: g.artists, top: g.topArtist, share: (g.total / grandTotal) * 100 }))}
                  render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label={LABEL[metric]} value={fmt(Number(d.value))} /><TipRow label="Artists" value={fmtInt(Number(d.artists))} /><TipRow label="Share of streams" value={fmtPct(Number(d.share))} /><TipRow label="Top artist" value={String(d.top)} /></>)} />
              </ChartCard>

              <ChartCard className="lg:col-span-2" title="Share of artists versus share of streams" subtitle="The ten genres with the most artists. When streams outrun artists, the genre punches above its weight." height={Math.max(300, 10 * 28 + 80)}
                legend={<><LegendDot color={VIOLET} label="Share of artists" /><LegendDot color={BRAND} label="Share of streams" /></>}
                table={{ headers: ['Genre', 'Share of artists (%)', 'Share of streams (%)'], rows: shareData.map((d) => [d.name, d.artistShare, d.streamShare]) }}>
                <ColumnChart data={shareData} xKey="name" xFormat={(v) => (v.length > 7 ? `${v.slice(0, 6)}…` : v)} xInterval={0} format={(n) => `${n.toFixed(0)}%`}
                  series={[{ key: 'artistShare', name: 'Share of artists', color: VIOLET }, { key: 'streamShare', name: 'Share of streams', color: BRAND }]}
                  render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Share of artists" value={fmtPct(Number(d.artistShare))} /><TipRow label="Share of streams" value={fmtPct(Number(d.streamShare))} /></>)} />
              </ChartCard>
            </div>
          )}

          {sel && (
            <Card className="mt-4 border-brand/30 p-5" aria-live="polite">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-extrabold tracking-tight">{sel.name}</h2>
                <Button variant="outline" size="sm" onClick={() => setPicked(null)}><X size={14} />Close drill-down</Button>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiCard label="Artists" value={sel.artists} format={fmtInt} />
                <KpiCard label="Total streams" value={sel.total} format={(n) => fmtStreams(n, 2)} hint={`${fmtPct((sel.total / grandTotal) * 100)} of streams in view`} />
                <KpiCard label="Average / median" text={`${fmtStreams(sel.mean)} / ${fmtStreams(sel.median)}`} />
                <KpiCard label="Collaborative share" value={sel.collabShare} format={(n) => fmtPct(n)} />
              </div>
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <ChartCard title={`Top artists in ${sel.name}`} subtitle="Select a bar to open the profile." height={Math.max(220, Math.min(8, selRows.length) * 32 + 30)} table={{ headers: ['Artist', 'Total (M)'], rows: [...selRows].sort((a, b) => b.total - a.total).slice(0, 8).map((a) => [a.name, a.total]) }}>
                  <HBar yWidth={120} format={(n) => fmtStreams(n, 0)} onBarClick={(d) => nav(`/artists?id=${String(d.id)}`)} data={[...selRows].sort((a, b) => b.total - a.total).slice(0, 8).map((a) => ({ name: a.name, value: a.total, id: a.id }))} />
                </ChartCard>
                <ChartCard title={`When ${sel.name} artists debuted`} subtitle="Artists by debut decade." height={Math.max(220, Math.min(8, selRows.length) * 32 + 30)}
                  table={{ headers: ['Decade', 'Artists'], rows: decadeCounts(selRows).map((d) => [d.decade, d.artists]) }}>
                  <ColumnChart data={decadeCounts(selRows)} xKey="decade" series={[{ key: 'artists', name: 'Artists', color: BRAND }]} format={fmtInt} xInterval={0} />
                </ChartCard>
              </div>
            </Card>
          )}

          <Card className="mt-4 p-5">
            <h3 className="mb-3 text-base font-bold">All genres in view</h3>
            <DataTable caption="Genre statistics" rows={shown} rowKey={(g) => g.name} columns={cols} defaultSort={{ key: 'total', dir: 'desc' }} onRowClick={(g) => setPicked(g.name)} />
            <div className="mt-3"><Note>Genres with few artists have unstable averages. Use the minimum-artists control to hide them.</Note></div>
          </Card>
        </>
      )}
    </>
  )
}

function decadeCounts(list: { debut: number | null }[]) {
  const map = new Map<string, number>()
  for (const r of list) if (r.debut != null) map.set(decadeOf(r.debut), (map.get(decadeOf(r.debut)) ?? 0) + 1)
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([decade, artists]) => ({ decade, artists }))
}
