import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useData } from '../context/DataContext'
import { FilterBar } from '../components/layout/FilterBar'
import { Card, KpiCard, PageHeader, Note } from '../components/ui/primitives'
import { NoRows } from '../components/ui/NoRows'
import { ChartCard, LegendDot } from '../components/charts/ChartCard'
import { HBar } from '../components/charts/common'
import { ChartTip, TipRow } from '../components/charts/ChartTip'
import { ANIM, AXIS, AXIS_LINE, BRAND, GRID, VIOLET, diverge } from '../components/charts/theme'
import { fmtInt, fmtNum, fmtPct, fmtStreams } from '../lib/format'
import { correlationMatrix, groupBy, summarize } from '../lib/stats'
import type { Artist } from '../lib/types'

const CORR: { key: keyof Artist; label: string }[] = [
  { key: 'debut', label: 'Debut year' }, { key: 'total', label: 'Total' }, { key: 'lead', label: 'Lead' }, { key: 'feature', label: 'Feature' },
  { key: 'solo', label: 'Solo' }, { key: 'collab', label: 'Collab' }, { key: 'soloPct', label: '% solo' },
]
const word = (r: number) => { const a = Math.abs(r); return a >= 0.8 ? 'very strong' : a >= 0.6 ? 'strong' : a >= 0.4 ? 'moderate' : a >= 0.2 ? 'weak' : 'negligible' }

export default function Collaboration() {
  const { rows } = useData()
  const nav = useNavigate()
  const s = useMemo(() => summarize(rows), [rows])
  const byGenre = useMemo(() => groupBy(rows, (r) => r.genre).sort((a, b) => b.total - a.total).slice(0, 12).map((g) => ({ name: g.name, solo: g.soloShare ?? 0, collab: g.collabShare ?? 0, artists: g.artists })), [rows])
  const byType = useMemo(() => groupBy(rows, (r) => r.type), [rows])
  const topCollab = useMemo(() => [...rows].filter((r) => r.collab != null).sort((a, b) => (b.collab as number) - (a.collab as number)).slice(0, 10), [rows])
  const topSolo = useMemo(() => [...rows].filter((r) => r.solo != null).sort((a, b) => (b.solo as number) - (a.solo as number)).slice(0, 10), [rows])
  const corr = useMemo(() => correlationMatrix(rows, CORR.map((c) => c.key)), [rows])
  const collabHeavy = rows.filter((r) => (r.collabPct ?? 0) > 50).length

  const pairs = useMemo(() => {
    const out: { a: string; b: string; r: number }[] = []
    for (let i = 0; i < CORR.length; i++) for (let j = i + 1; j < CORR.length; j++) {
      const r = corr[i][j]
      const ka = CORR[i].key, kb = CORR[j].key
      if (r == null || ka === 'total' || kb === 'total') continue // total is the sum of its parts, so those links are by construction
      out.push({ a: CORR[i].label, b: CORR[j].label, r })
    }
    return out.sort((x, y) => Math.abs(y.r) - Math.abs(x.r)).slice(0, 5)
  }, [corr])

  if (!rows.length) return (<><PageHeader title="Collaboration Analysis" description="Solo versus collaborative streams across artists, genres and artist types." /><FilterBar /><NoRows /></>)

  const pie = [{ name: 'Solo', value: s.solo }, { name: 'Collaborative', value: s.collab }]
  return (
    <>
      <PageHeader title="Collaboration Analysis" description="Solo versus collaborative streams across artists, genres and artist types, plus how the stream measures relate to each other." />
      <FilterBar />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard accent label="Solo streams" value={s.soloShare} format={(n) => fmtPct(n)} hint={fmtStreams(s.solo)} />
        <KpiCard label="Collaborative streams" value={s.collabShare} format={(n) => fmtPct(n)} hint={fmtStreams(s.collab)} />
        <KpiCard label="Collaboration-heavy artists" value={collabHeavy} format={fmtInt} hint={`${fmtPct((collabHeavy / rows.length) * 100, 0)} get over half their streams from collaborations`} />
        <KpiCard label="Most collaborative streams" text={topCollab[0]?.name ?? 'n/a'} hint={topCollab[0] ? fmtStreams(topCollab[0].collab) : undefined} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <ChartCard className="lg:col-span-2" title="Solo versus collaborative" subtitle="Share of all streams in view." height={300} legend={<><LegendDot color={BRAND} label="Solo" /><LegendDot color={VIOLET} label="Collaborative" /></>} table={{ headers: ['Type', 'Streams (M)'], rows: pie.map((p) => [p.name, p.value]) }}>
          <ResponsiveContainer width="100%" height="100%"><PieChart>
            <Pie data={pie} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="92%" paddingAngle={2} stroke="#131415" strokeWidth={2} {...ANIM}><Cell fill={BRAND} /><Cell fill={VIOLET} /></Pie>
            <Tooltip content={<ChartTip render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Streams" value={fmtStreams(Number(d.value), 2)} /><TipRow label="Share" value={fmtPct((Number(d.value) / (s.solo + s.collab)) * 100)} /></>)} />} />
          </PieChart></ResponsiveContainer>
        </ChartCard>

        <ChartCard className="lg:col-span-3" title="Collaboration share by genre" subtitle="The 12 genres with the most streams. Each bar sums to 100%." height={Math.max(320, byGenre.length * 28 + 40)} legend={<><LegendDot color={BRAND} label="Solo" /><LegendDot color={VIOLET} label="Collaborative" /></>}
          table={{ headers: ['Genre', 'Solo (%)', 'Collaborative (%)', 'Artists'], rows: byGenre.map((g) => [g.name, g.solo, g.collab, g.artists]) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byGenre} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }} barCategoryGap={6}>
              <CartesianGrid horizontal={false} stroke={GRID} />
              <XAxis type="number" domain={[0, 100]} tick={AXIS} axisLine={AXIS_LINE} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" width={110} tick={AXIS} axisLine={false} tickLine={false} interval={0} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<ChartTip format={(v) => fmtPct(Number(v))} />} />
              <Bar dataKey="solo" name="Solo" stackId="s" fill={BRAND} stroke="#131415" strokeWidth={2} maxBarSize={20} {...ANIM} />
              <Bar dataKey="collab" name="Collaborative" stackId="s" fill={VIOLET} stroke="#131415" strokeWidth={2} radius={[0, 4, 4, 0]} maxBarSize={20} {...ANIM} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Biggest collaborative catalogues" subtitle="Top 10 artists by collaborative streams. Select a bar to open the profile." height={340} table={{ headers: ['Artist', 'Collaborative streams (M)'], rows: topCollab.map((a) => [a.name, a.collab]) }}>
          <HBar yWidth={118} color={VIOLET} format={(n) => fmtStreams(n, 0)} label="Collaborative streams" onBarClick={(d) => nav(`/artists?id=${String(d.id)}`)} data={topCollab.map((a) => ({ name: a.name, value: a.collab as number, id: a.id, pct: a.collabPct }))}
            render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Collaborative" value={fmtStreams(Number(d.value))} /><TipRow label="Of their streams" value={fmtPct(d.pct as number | null)} /></>)} />
        </ChartCard>
        <ChartCard title="Biggest solo catalogues" subtitle="Top 10 artists by solo streams." height={340} table={{ headers: ['Artist', 'Solo streams (M)'], rows: topSolo.map((a) => [a.name, a.solo]) }}>
          <HBar yWidth={118} color={BRAND} format={(n) => fmtStreams(n, 0)} label="Solo streams" onBarClick={(d) => nav(`/artists?id=${String(d.id)}`)} data={topSolo.map((a) => ({ name: a.name, value: a.solo as number, id: a.id, pct: a.soloPct }))}
            render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Solo" value={fmtStreams(Number(d.value))} /><TipRow label="Of their streams" value={fmtPct(d.pct as number | null)} /></>)} />
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4">
        {byType.map((t) => (
          <Card key={t.name} className="p-5">
            <h3 className="text-base font-bold">{t.name} artists</h3>
            <p className="num mt-2 text-3xl font-extrabold tracking-tight">{fmtPct(t.collabShare)} <span className="text-base font-semibold text-muted">collaborative</span></p>
            <p className="mt-1 text-sm text-muted">{fmtInt(t.artists)} artists averaging {fmtStreams(t.mean)} streams.</p>
          </Card>
        ))}
      </div>

      <section className="mt-10" aria-labelledby="corr">
        <h2 id="corr" className="text-2xl font-extrabold tracking-tight">Correlation analysis</h2>
        <p className="mb-4 mt-1 max-w-2xl text-sm text-muted">Pearson correlation between artist-level measures for the artists in view. Green means two measures rise together, violet means one rises as the other falls.</p>
        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="p-5 lg:col-span-3">
            <div className="overflow-x-auto">
              <div role="table" aria-label="Correlation matrix" className="grid min-w-[480px] gap-1" style={{ gridTemplateColumns: `88px repeat(${CORR.length}, minmax(0, 1fr))` }}>
                <div />
                {CORR.map((c) => <div key={c.key} className="px-1 pb-1 text-center text-[11px] font-semibold text-muted">{c.label}</div>)}
                {CORR.map((row, i) => (
                  <div key={row.key} role="row" className="contents">
                    <div className="flex items-center pr-2 text-[12px] font-semibold text-muted">{row.label}</div>
                    {CORR.map((col, j) => {
                      const r = corr[i][j]
                      const strong = r != null && Math.abs(r) > 0.55
                      return (
                        <div key={col.key} role="cell" tabIndex={0} title={`${row.label} and ${col.label}: ${r == null ? 'not enough data' : `${fmtNum(r)} (${word(r)})`}`} aria-label={`${row.label} and ${col.label}: ${r == null ? 'not enough data' : fmtNum(r)}`}
                          className="num grid aspect-square min-h-9 cursor-default place-items-center rounded-md text-[12px] font-bold transition-transform hover:z-10 hover:scale-110 focus-visible:scale-110" style={{ background: diverge(r), color: strong ? '#07120b' : '#e8ecea' }}>
                          {r == null ? 'n/a' : fmtNum(r)}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card className="p-5 lg:col-span-2">
            <h3 className="text-base font-bold">Strongest relationships</h3>
            <ul className="mt-3 space-y-3">
              {pairs.map((p) => (
                <li key={`${p.a}-${p.b}`} className="flex items-center justify-between gap-3 text-sm">
                  <span>{p.a} and {p.b}<span className="block text-xs text-faint">{word(p.r)} {p.r >= 0 ? 'positive' : 'negative'}</span></span>
                  <span className="num rounded-full bg-white/8 px-3 py-1 font-bold" style={{ color: p.r >= 0 ? BRAND : VIOLET }}>{fmtNum(p.r)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4"><Note>Total streams equals solo + collaborative by construction, so links between Total and its parts are left out of this list. Correlation does not show cause.</Note></div>
          </Card>
        </div>
      </section>
    </>
  )
}
