import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { FilterBar } from '../components/layout/FilterBar'
import { Card, PageHeader, Unavailable, Note } from '../components/ui/primitives'
import { NoRows } from '../components/ui/NoRows'
import { ChartCard } from '../components/charts/ChartCard'
import { ColumnChart, ScatterPlot } from '../components/charts/common'
import { TipRow } from '../components/charts/ChartTip'
import { BRAND, VIOLET } from '../components/charts/theme'
import { fmtInt, fmtPct, fmtStreams } from '../lib/format'
import { histogram, present, sum } from '../lib/stats'

// Analyst-defined thresholds on the share of an artist's streams that are solo recordings.
const SOLO_LED = 75
const COLLAB_LED = 25

export default function ListeningPatterns() {
  const { rows } = useData()
  const nav = useNavigate()
  const withShare = useMemo(() => rows.filter((r) => present(r.soloPct)), [rows])

  const arche = useMemo(() => {
    const defs = [
      { name: 'Solo-led', hint: `${SOLO_LED}% or more of streams are solo`, test: (p: number) => p >= SOLO_LED, color: BRAND },
      { name: 'Balanced', hint: `Between ${COLLAB_LED}% and ${SOLO_LED}% solo`, test: (p: number) => p < SOLO_LED && p > COLLAB_LED, color: '#9ba4a0' },
      { name: 'Collaboration-led', hint: `${COLLAB_LED}% or less of streams are solo`, test: (p: number) => p <= COLLAB_LED, color: VIOLET },
    ]
    return defs.map((d) => {
      const list = withShare.filter((r) => d.test(r.soloPct as number))
      return { ...d, artists: list.length, total: sum(list.map((r) => r.total)), mean: list.length ? sum(list.map((r) => r.total)) / list.length : 0 }
    })
  }, [withShare])

  const soloHist = useMemo(() => histogram(withShare.map((r) => Math.min(99.999, r.soloPct as number)), 10, 0, 100, (n) => `${Math.round(n)}%`), [withShare])
  const featHist = useMemo(() => {
    const vals = rows.filter((r) => present(r.lead) && present(r.feature) && (r.lead as number) + (r.feature as number) > 0).map((r) => Math.min(99.999, ((r.feature as number) / ((r.lead as number) + (r.feature as number))) * 100))
    return histogram(vals, 10, 0, 100, (n) => `${Math.round(n)}%`)
  }, [rows])

  return (
    <>
      <PageHeader title="Listening Patterns" description="How artist streams are built: alone, with collaborators, or as a guest on other people's songs." />
      <Unavailable title="Listener behaviour is not in this dataset">
        There are no listener counts, sessions, skips, devices or timestamps, so real listening habits such as time of day or repeat plays cannot be shown. This page describes <b className="text-fg">stream mix patterns</b>, which the data does support.
      </Unavailable>
      <FilterBar />
      {!rows.length ? <NoRows /> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            {arche.map((a) => (
              <Card key={a.name} className="relative overflow-hidden p-5">
                <span className="absolute inset-y-0 left-0 w-1" style={{ background: a.color }} />
                <h3 className="text-base font-bold">{a.name}</h3>
                <p className="mt-0.5 text-[13px] text-muted">{a.hint}</p>
                <p className="num mt-3 text-3xl font-extrabold tracking-tight">{fmtInt(a.artists)} <span className="text-base font-semibold text-muted">artists</span></p>
                <p className="mt-1 text-sm text-muted">{fmtPct(withShare.length ? (a.artists / withShare.length) * 100 : 0, 0)} of artists, averaging <b className="num text-fg">{fmtStreams(a.mean)}</b> streams</p>
              </Card>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <ChartCard title="How solo are artists' streams?" subtitle="Artists grouped by the share of their streams that come from solo recordings." height={300} table={{ headers: ['Solo share', 'Artists'], rows: soloHist.map((b) => [b.label, b.count]) }}>
              <ColumnChart data={soloHist.map((b) => ({ band: b.label, artists: b.count }))} xKey="band" xFormat={(v) => v.split(' ')[0]} xInterval={0} series={[{ key: 'artists', name: 'Artists', color: BRAND }]} format={fmtInt}
                render={(d) => (<><div className="mb-1 font-bold">Solo share {String(d.band)}</div><TipRow label="Artists" value={fmtInt(Number(d.artists))} /></>)} />
            </ChartCard>
            <ChartCard title="How much comes from featuring?" subtitle="Artists grouped by feature streams as a share of lead + feature streams." height={300} table={{ headers: ['Feature share', 'Artists'], rows: featHist.map((b) => [b.label, b.count]) }}>
              <ColumnChart data={featHist.map((b) => ({ band: b.label, artists: b.count }))} xKey="band" xFormat={(v) => v.split(' ')[0]} xInterval={0} series={[{ key: 'artists', name: 'Artists', color: VIOLET }]} format={fmtInt}
                render={(d) => (<><div className="mb-1 font-bold">Feature share {String(d.band)}</div><TipRow label="Artists" value={fmtInt(Number(d.artists))} /></>)} />
            </ChartCard>
          </div>

          <ChartCard className="mt-4" title="Solo share versus total streams" subtitle="Each dot is one artist. Select a dot to open the profile." height={360} table={{ headers: ['Artist', 'Solo share (%)', 'Total (M)'], rows: withShare.map((r) => [r.name, r.soloPct, r.total]) }}>
            <ScatterPlot data={withShare.map((r) => ({ x: r.soloPct as number, y: r.total, name: r.name, id: r.id }))} xLabel="Share of streams that are solo" yLabel="Total streams" xFormat={(n) => `${Math.round(n)}%`} yFormat={(n) => fmtStreams(n, 0)} yScale="sqrt" xDomain={[0, 100]} yDomain={[0, 'auto']} onPointClick={(d) => d.id && nav(`/artists?id=${d.id}`)}
              render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Solo share" value={fmtPct(Number(d.x))} /><TipRow label="Total streams" value={fmtStreams(Number(d.y))} /></>)} />
          </ChartCard>
          <div className="mt-3"><Note>The solo-led, balanced and collaboration-led thresholds ({SOLO_LED}% and {COLLAB_LED}%) are an analyst choice made for this page, not a field in the dataset.</Note></div>
        </>
      )}
    </>
  )
}
