import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { X } from 'lucide-react'
import { useData } from '../context/DataContext'
import { FilterBar } from '../components/layout/FilterBar'
import { Button, Card, PageHeader, Segmented, Unavailable, Note } from '../components/ui/primitives'
import { NoRows } from '../components/ui/NoRows'
import { ChartCard } from '../components/charts/ChartCard'
import { ColumnChart, HBar, ScatterPlot } from '../components/charts/common'
import { ChartTip, TipRow } from '../components/charts/ChartTip'
import { ANIM, AXIS, AXIS_LINE, BRAND, CAT, GRID } from '../components/charts/theme'
import { DataTable, type Column } from '../components/ui/DataTable'
import { fmtInt, fmtPct, fmtStreams } from '../lib/format'
import { decadeOf, groupBy } from '../lib/stats'
import type { GroupStat } from '../lib/types'

type M = 'total' | 'mean' | 'artists'
const LABEL: Record<M, string> = { total: 'Total streams', mean: 'Average per artist', artists: 'Number of artists' }

export default function GlobalTrends() {
  const { rows } = useData()
  const nav = useNavigate()
  const [metric, setMetric] = useState<M>('total')
  const [picked, setPicked] = useState<string | null>(null)

  const countries = useMemo(() => groupBy(rows, (r) => r.country), [rows])
  const languages = useMemo(() => groupBy(rows, (r) => r.language).sort((a, b) => b.total - a.total), [rows])
  const ranked = useMemo(() => [...countries].sort((a, b) => b[metric] - a[metric]), [countries, metric])
  const fmt = metric === 'artists' ? fmtInt : (n: number) => fmtStreams(n, 1)

  const cohorts = useMemo(() => {
    const m = new Map<string, { n: number; total: number }>()
    for (const r of rows) if (r.debut != null) { const k = decadeOf(r.debut); const c = m.get(k) ?? { n: 0, total: 0 }; c.n++; c.total += r.total; m.set(k, c) }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([decade, c]) => ({ decade, artists: c.n, total: c.total, mean: c.total / c.n }))
  }, [rows])
  const perYear = useMemo(() => {
    const m = new Map<number, number>()
    for (const r of rows) if (r.debut != null) m.set(r.debut, (m.get(r.debut) ?? 0) + 1)
    const ys = [...m.keys()]
    if (!ys.length) return []
    const out = []
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) out.push({ year: y, artists: m.get(y) ?? 0 })
    return out
  }, [rows])

  const selRows = useMemo(() => (picked ? rows.filter((r) => r.country === picked).sort((a, b) => b.total - a.total) : []), [picked, rows])
  const langColor = (name: string) => { const i = languages.findIndex((l) => l.name === name); return i >= 0 && i < CAT.length ? CAT[i] : '#5b6365' }

  const cols: Column<GroupStat>[] = [
    { key: 'name', header: 'Country', render: (g) => <button className="font-semibold hover:text-brand" onClick={() => setPicked(g.name)}>{g.name}</button>, sortValue: (g) => g.name },
    { key: 'artists', header: 'Artists', align: 'right', render: (g) => fmtInt(g.artists), sortValue: (g) => g.artists },
    { key: 'total', header: 'Total', align: 'right', render: (g) => fmtStreams(g.total), sortValue: (g) => g.total },
    { key: 'mean', header: 'Average', align: 'right', render: (g) => fmtStreams(g.mean), sortValue: (g) => g.mean },
    { key: 'top', header: 'Top artist', render: (g) => g.topArtist, sortValue: (g) => g.topArtist, hideBelow: 'md' },
  ]

  return (
    <>
      <PageHeader title="Global Trends" description="Where artists come from, which languages they sing in, and how streams differ between debut generations." />
      <Unavailable title="Countries here are artist origins, and the only time field is debut year">
        The dataset does not say where streams were played or when. Country charts compare the home countries of artists, and the trend charts compare debut cohorts, not streams over time.
      </Unavailable>
      <FilterBar />
      {!rows.length ? <NoRows /> : (
        <>
          <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
            <Segmented label="Compare countries by" value={metric} onChange={setMetric} options={(Object.keys(LABEL) as M[]).map((k) => ({ value: k, label: LABEL[k] }))} />
            <p className="text-sm text-muted"><span className="num font-bold text-fg">{countries.length}</span> countries in view, <span className="num font-bold text-fg">{countries.filter((c) => c.artists === 1).length}</span> with a single artist</p>
          </Card>

          <div className="grid gap-4 lg:grid-cols-5">
            <ChartCard className="lg:col-span-3" title={`${LABEL[metric]} by country of origin`} subtitle={`Top ${Math.min(12, ranked.length)} countries. Select a bar to list its artists.`} height={Math.max(300, Math.min(12, ranked.length) * 30 + 40)}
              table={{ headers: ['Country', 'Artists', 'Total (M)', 'Average (M)'], rows: ranked.map((g) => [g.name, g.artists, g.total, g.mean]) }}>
              <HBar yWidth={112} selected={picked} format={fmt} label={LABEL[metric]} onBarClick={(d) => setPicked(String(d.name))}
                data={ranked.slice(0, 12).map((g) => ({ name: g.name, value: g[metric], artists: g.artists, top: g.topArtist }))}
                render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label={LABEL[metric]} value={fmt(Number(d.value))} /><TipRow label="Artists" value={fmtInt(Number(d.artists))} /><TipRow label="Top artist" value={String(d.top)} />{Number(d.artists) === 1 && <p className="mt-1 text-xs text-faint">Only one artist, so the average is that artist.</p>}</>)} />
            </ChartCard>

            <ChartCard className="lg:col-span-2" title="Streams by primary language" subtitle="Total streams of artists grouped by their primary language." height={Math.max(300, Math.min(12, ranked.length) * 30 + 40)}
              table={{ headers: ['Language', 'Artists', 'Total (M)', 'Average (M)'], rows: languages.map((g) => [g.name, g.artists, g.total, g.mean]) }}>
              <HBar yWidth={92} format={(n) => fmtStreams(n, 0)} color={(d) => langColor(d.name)} label="Total streams" data={languages.slice(0, 11).map((g) => ({ name: g.name, value: g.total, artists: g.artists, mean: g.mean }))}
                render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Total streams" value={fmtStreams(Number(d.value), 2)} /><TipRow label="Artists" value={fmtInt(Number(d.artists))} /><TipRow label="Average per artist" value={fmtStreams(Number(d.mean))} /></>)} />
            </ChartCard>
          </div>

          {picked && (
            <Card className="mt-4 border-brand/30 p-5" aria-live="polite">
              <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-2xl font-extrabold tracking-tight">{picked}</h2><Button variant="outline" size="sm" onClick={() => setPicked(null)}><X size={14} />Close</Button></div>
              {selRows.length === 0 ? <p className="text-sm text-muted">No artists from {picked} match the current filters.</p> : (
                <DataTable caption={`Artists from ${picked}`} rows={selRows} rowKey={(a) => a.id} pageSize={5} pageSizes={[5, 10, 25]} onRowClick={(a) => nav(`/artists?id=${a.id}`)}
                  columns={[{ key: 'n', header: 'Artist', render: (a) => <span className="font-semibold">{a.name}</span>, sortValue: (a) => a.name }, { key: 'g', header: 'Genre', render: (a) => a.genre, hideBelow: 'sm' }, { key: 't', header: 'Total', align: 'right', render: (a) => fmtStreams(a.total), sortValue: (a) => a.total }]} defaultSort={{ key: 't', dir: 'desc' }} />
              )}
            </Card>
          )}

          <h2 className="mb-1 mt-10 text-2xl font-extrabold tracking-tight">Debut cohorts</h2>
          <p className="mb-4 max-w-2xl text-sm text-muted">Artists grouped by the decade they debuted. Older cohorts have had more time to build catalogues, so compare them with care.</p>
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Average streams per artist by debut decade" height={280} table={{ headers: ['Decade', 'Artists', 'Average (M)', 'Total (M)'], rows: cohorts.map((c) => [c.decade, c.artists, c.mean, c.total]) }}>
              <ColumnChart data={cohorts} xKey="decade" xInterval={0} series={[{ key: 'mean', name: 'Average streams', color: BRAND }]} format={(n) => fmtStreams(n, 0)}
                render={(d) => (<><div className="mb-1 font-bold">{String(d.decade)}</div><TipRow label="Average per artist" value={fmtStreams(Number(d.mean))} /><TipRow label="Artists" value={fmtInt(Number(d.artists))} /><TipRow label="Total streams" value={fmtStreams(Number(d.total))} /></>)} />
            </ChartCard>
            <ChartCard title="Artists by debut year" subtitle="How many artists in view debuted each year." height={280} table={{ headers: ['Year', 'Artists'], rows: perYear.map((p) => [p.year, p.artists]) }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={perYear} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <defs><linearGradient id="yearFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={BRAND} stopOpacity={0.45} /><stop offset="100%" stopColor={BRAND} stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid vertical={false} stroke={GRID} />
                  <XAxis dataKey="year" tick={AXIS} axisLine={AXIS_LINE} tickLine={false} minTickGap={28} />
                  <YAxis tick={AXIS} axisLine={false} tickLine={false} width={34} allowDecimals={false} />
                  <Tooltip cursor={{ stroke: 'rgba(255,255,255,0.25)' }} content={<ChartTip render={(d) => (<><div className="mb-1 font-bold">{String(d.year)}</div><TipRow label="Artists debuting" value={fmtInt(Number(d.artists))} /></>)} />} />
                  <Area type="monotone" dataKey="artists" name="Artists" stroke={BRAND} strokeWidth={2} fill="url(#yearFill)" activeDot={{ r: 5, stroke: '#131415', strokeWidth: 2 }} {...ANIM} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
          <ChartCard className="mt-4" title="Debut year versus total streams" subtitle="Each dot is one artist. Select a dot to open the profile." height={360} table={{ headers: ['Artist', 'Debut year', 'Total (M)'], rows: rows.filter((r) => r.debut != null).map((r) => [r.name, r.debut, r.total]) }}>
            <ScatterPlot data={rows.filter((r) => r.debut != null).map((r) => ({ x: r.debut as number, y: r.total, name: r.name, id: r.id, genre: r.genre }))} xLabel="Debut year" yLabel="Total streams" xFormat={(n) => String(Math.round(n))} yFormat={(n) => fmtStreams(n, 0)} xDomain={['dataMin', 'dataMax'] as unknown as ['auto', 'auto']} yScale="sqrt" yDomain={[0, 'auto']}
              onPointClick={(d) => d.id && nav(`/artists?id=${d.id}`)}
              render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Debut" value={String(d.x)} /><TipRow label="Total streams" value={fmtStreams(Number(d.y))} /><TipRow label="Genre" value={String(d.genre)} /></>)} />
          </ChartCard>
          <Card className="mt-4 p-5">
            <h3 className="mb-3 text-base font-bold">All countries in view</h3>
            <DataTable caption="Country statistics" rows={countries} rowKey={(g) => g.name} columns={cols} defaultSort={{ key: 'total', dir: 'desc' }} pageSize={10} onRowClick={(g) => setPicked(g.name)} />
          </Card>
          <div className="mt-3"><Note>{(() => { const lead = [...countries].sort((a, b) => b.artists - a.artists)[0]; return `${lead.name} is the home country of ${fmtPct((lead.artists / rows.length) * 100, 0)} of the artists in view. `})()}Country averages for countries with one artist describe that single artist.</Note></div>
        </>
      )}
    </>
  )
}
