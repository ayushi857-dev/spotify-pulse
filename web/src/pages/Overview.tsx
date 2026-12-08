import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { BarChart3, Crown, Disc3, Globe2, Languages, Sigma, Users, UserRound } from 'lucide-react'
import { useData } from '../context/DataContext'
import { FilterBar } from '../components/layout/FilterBar'
import { Card, KpiCard, PageHeader, Note } from '../components/ui/primitives'
import { NoRows } from '../components/ui/NoRows'
import { ChartCard, LegendDot } from '../components/charts/ChartCard'
import { ColumnChart, HBar } from '../components/charts/common'
import { ChartTip, TipRow } from '../components/charts/ChartTip'
import { ANIM, BRAND, CAT } from '../components/charts/theme'
import { fmtInt, fmtPct, fmtStreams } from '../lib/format'
import { groupBy, summarize, topShare } from '../lib/stats'

const BANDS = [
  { label: 'Under 5B', lo: 0, hi: 5000 },
  { label: '5B to 10B', lo: 5000, hi: 10000 },
  { label: '10B to 20B', lo: 10000, hi: 20000 },
  { label: '20B to 40B', lo: 20000, hi: 40000 },
  { label: '40B to 80B', lo: 40000, hi: 80000 },
  { label: '80B and up', lo: 80000, hi: Infinity },
]

export default function Overview() {
  const { rows } = useData()
  const nav = useNavigate()
  const s = useMemo(() => summarize(rows), [rows])
  const top = useMemo(() => [...rows].sort((a, b) => b.total - a.total), [rows])
  const genres = useMemo(() => groupBy(rows, (r) => r.genre).sort((a, b) => b.total - a.total), [rows])
  const bands = useMemo(() => BANDS.map((b) => ({ band: b.label, artists: rows.filter((r) => r.total >= b.lo && r.total < b.hi).length })), [rows])
  const top10pct = useMemo(() => topShare(rows.map((r) => r.total), Math.max(1, Math.ceil(rows.length * 0.1))), [rows])

  if (!rows.length) return (<><PageHeader title="Overview" description="A snapshot of streaming performance across the artists in view." /><FilterBar /><NoRows /></>)

  const pie = [...genres.slice(0, 7).map((g) => ({ name: g.name, value: g.total })), ...(genres.length > 7 ? [{ name: 'All other genres', value: genres.slice(7).reduce((a, g) => a + g.total, 0) }] : [])]
  const pieColor = (i: number, name: string) => (name === 'All other genres' ? '#4a5052' : CAT[i % CAT.length])

  return (
    <>
      <PageHeader title="Overview" description="A snapshot of streaming performance across the artists in view. Every figure is calculated from the dataset and responds to the filters." />
      <FilterBar />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard accent label="Artists" value={s.artists} format={fmtInt} icon={<Users size={18} />} hint={`${s.genres} genres, ${s.countries} countries`} />
        <KpiCard label="Total streams" value={s.total} format={(n) => fmtStreams(n, 2)} icon={<Sigma size={18} />} hint="Sum of all artists in view" />
        <KpiCard label="Average per artist" value={s.mean} format={fmtStreams} icon={<BarChart3 size={18} />} hint={`Median ${fmtStreams(s.median)}`} />
        <KpiCard label="Top artist" text={top[0].name} icon={<Crown size={18} />} hint={`${fmtStreams(top[0].total)} streams`} />
        <KpiCard label="Leading genre by streams" text={genres[0].name} icon={<Disc3 size={18} />} hint={`${fmtStreams(genres[0].total)} from ${genres[0].artists} artists`} />
        <KpiCard label="Top 10% of artists hold" value={top10pct} format={(n) => fmtPct(n, 0)} icon={<UserRound size={18} />} hint="Share of all streams in view" />
        <KpiCard label="Solo streams" value={s.soloShare} format={(n) => fmtPct(n)} icon={<Globe2 size={18} />} hint={`${fmtStreams(s.solo)} streams`} />
        <KpiCard label="Collaborative streams" value={s.collabShare} format={(n) => fmtPct(n)} icon={<Languages size={18} />} hint={`${fmtStreams(s.collab)} streams`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <ChartCard className="lg:col-span-3" title="Top 10 artists by total streams" subtitle="Select a bar to open the artist profile." height={380}
          table={{ headers: ['Artist', 'Genre', 'Total streams (M)'], rows: top.slice(0, 10).map((a) => [a.name, a.genre, a.total]) }}>
          <HBar yWidth={130} data={top.slice(0, 10).map((a) => ({ name: a.name, value: a.total, id: a.id, genre: a.genre, country: a.country }))} format={(n) => fmtStreams(n, 0)} onBarClick={(d) => nav(`/artists?id=${d.id}`)}
            render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Total streams" value={fmtStreams(Number(d.value), 2)} /><TipRow label="Genre" value={String(d.genre)} /><TipRow label="Country" value={String(d.country)} /></>)} />
        </ChartCard>

        <ChartCard className="lg:col-span-2" title="Share of streams by genre" subtitle="The seven largest genres by total streams." height={380}
          legend={pie.map((p, i) => <LegendDot key={p.name} color={pieColor(i, p.name)} label={p.name} />)}
          table={{ headers: ['Genre', 'Total streams (M)'], rows: pie.map((p) => [p.name, p.value]) }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pie} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="92%" paddingAngle={2} stroke="#131415" strokeWidth={2} {...ANIM}>
                {pie.map((p, i) => <Cell key={p.name} fill={pieColor(i, p.name)} />)}
              </Pie>
              <Tooltip content={<ChartTip render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Streams" value={fmtStreams(Number(d.value), 2)} /><TipRow label="Share" value={fmtPct((Number(d.value) / s.total) * 100)} /></>)} />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <ChartCard className="lg:col-span-3" title="How artist streams are distributed" subtitle="Number of artists in each total-streams band." height={300}
          table={{ headers: ['Band', 'Artists'], rows: bands.map((b) => [b.band, b.artists]) }}>
          <ColumnChart data={bands} xKey="band" series={[{ key: 'artists', name: 'Artists', color: BRAND }]} format={fmtInt} xInterval={0}
            render={(d) => (<><div className="mb-1 font-bold">{String(d.band)}</div><TipRow label="Artists" value={fmtInt(Number(d.artists))} /><TipRow label="Share of artists in view" value={fmtPct((Number(d.artists) / rows.length) * 100)} /></>)} />
        </ChartCard>
        <Card className="p-5 lg:col-span-2">
          <h3 className="text-base font-bold">What stands out</h3>
          <ul className="mt-3 space-y-3 text-[14px] leading-relaxed text-muted">
            <li>The average artist has <b className="text-fg">{fmtStreams(s.mean)}</b> streams but the median is <b className="text-fg">{fmtStreams(s.median)}</b>, so a small group of very large catalogues pulls the average up.</li>
            <li>The top 10% of artists account for <b className="text-fg">{fmtPct(top10pct, 0)}</b> of all streams in view.</li>
            <li>{s.soloShare != null && s.collabShare != null && (s.collabShare > s.soloShare ? 'Collaborative recordings' : 'Solo recordings')} make up the larger share of streams at <b className="text-fg">{fmtPct(Math.max(s.soloShare ?? 0, s.collabShare ?? 0))}</b>.</li>
            <li>The 90th percentile sits at <b className="text-fg">{fmtStreams(s.p90)}</b>, and the single largest artist has <b className="text-fg">{fmtStreams(s.max)}</b>.</li>
          </ul>
          <div className="mt-4"><Note>Total streams are per artist, in millions in the source file. This view shows artists, not tracks or listeners.</Note></div>
        </Card>
      </div>
    </>
  )
}
