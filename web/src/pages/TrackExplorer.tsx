import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { FilterBar } from '../components/layout/FilterBar'
import { Card, PageHeader, Unavailable, Note, Badge } from '../components/ui/primitives'
import { NoRows } from '../components/ui/NoRows'
import { ChartCard, LegendDot } from '../components/charts/ChartCard'
import { ColumnChart, ScatterPlot } from '../components/charts/common'
import { TipRow } from '../components/charts/ChartTip'
import { BRAND, VIOLET } from '../components/charts/theme'
import { DataTable, type Column } from '../components/ui/DataTable'
import { fmtPct, fmtStreams } from '../lib/format'
import { present, sum } from '../lib/stats'
import type { Artist } from '../lib/types'

const featureShare = (a: Artist) => (present(a.lead) && present(a.feature) && a.lead + a.feature > 0 ? (a.feature / (a.lead + a.feature)) * 100 : null)

export default function TrackExplorer() {
  const { rows } = useData()
  const nav = useNavigate()
  const top = useMemo(() => [...rows].sort((a, b) => b.total - a.total).slice(0, 12), [rows])
  const complete = useMemo(() => rows.filter((r) => present(r.lead) && present(r.feature)), [rows])
  const leadTotal = sum(complete.map((r) => r.lead as number))
  const featTotal = sum(complete.map((r) => r.feature as number))

  const columns: Column<Artist>[] = [
    { key: 'name', header: 'Artist', render: (a) => <span className="font-semibold">{a.name}</span>, sortValue: (a) => a.name },
    { key: 'genre', header: 'Genre', render: (a) => a.genre, sortValue: (a) => a.genre, hideBelow: 'sm' },
    { key: 'total', header: 'Total', align: 'right', render: (a) => fmtStreams(a.total), sortValue: (a) => a.total },
    { key: 'lead', header: 'As lead', align: 'right', render: (a) => fmtStreams(a.lead), sortValue: (a) => a.lead },
    { key: 'feature', header: 'As feature', align: 'right', render: (a) => fmtStreams(a.feature), sortValue: (a) => a.feature },
    { key: 'fshare', header: 'Feature share', align: 'right', render: (a) => fmtPct(featureShare(a)), sortValue: featureShare, hideBelow: 'md' },
  ]

  return (
    <>
      <PageHeader title="Track Explorer" description="How each artist's streams split between songs they lead and songs where they are a featured guest." />
      <Unavailable title="Track-level data is not in this dataset">
        The source file has one row per artist, with no track, album or release information, so individual tracks cannot be listed or ranked. This page shows the closest real signal instead: streams where the artist is the <b className="text-fg">lead</b> versus a <b className="text-fg">feature</b>.
      </Unavailable>
      <FilterBar />
      {!rows.length ? <NoRows /> : (
        <>
          <div className="grid gap-4 lg:grid-cols-5">
            <ChartCard className="lg:col-span-3" title="Lead streams versus feature streams" subtitle="Each dot is one artist. Axes use a square-root scale so smaller artists stay visible. Select a dot to open the profile." height={380}
              table={{ headers: ['Artist', 'Lead (M)', 'Feature (M)'], rows: complete.map((r) => [r.name, r.lead, r.feature]) }}>
              <ScatterPlot data={complete.map((r) => ({ x: r.lead as number, y: r.feature as number, name: r.name, id: r.id, genre: r.genre }))} xLabel="Lead streams" yLabel="Feature streams" xFormat={(n) => fmtStreams(n, 0)} yFormat={(n) => fmtStreams(n, 0)} xScale="sqrt" yScale="sqrt" xDomain={[0, 'auto']} yDomain={[0, 'auto']}
                onPointClick={(d) => d.id && nav(`/artists?id=${d.id}`)}
                render={(d) => (<><div className="mb-1 font-bold">{String(d.name)}</div><TipRow label="Lead" value={fmtStreams(Number(d.x))} /><TipRow label="Feature" value={fmtStreams(Number(d.y))} /><TipRow label="Genre" value={String(d.genre)} /></>)} />
            </ChartCard>
            <Card className="flex flex-col justify-center gap-5 p-6 lg:col-span-2">
              <div>
                <p className="text-sm text-muted">Streams as lead artist</p>
                <p className="num mt-1 text-4xl font-extrabold tracking-tight">{fmtStreams(leadTotal, 2)}</p>
              </div>
              <div>
                <p className="text-sm text-muted">Streams as featured artist</p>
                <p className="num mt-1 text-4xl font-extrabold tracking-tight">{fmtStreams(featTotal, 2)}</p>
              </div>
              <p className="text-sm text-muted">Features are <b className="text-fg">{fmtPct((featTotal / (leadTotal + featTotal)) * 100)}</b> of lead + feature streams for the artists in view.</p>
              <Note>For a few artists lead + feature does not equal total. Values are shown as provided; see the About page for the validation report.</Note>
            </Card>
          </div>

          <ChartCard className="mt-4" title="Lead and feature streams for the 12 biggest artists" subtitle="Stacked as provided in the source file." height={320}
            legend={<><LegendDot color={BRAND} label="As lead" /><LegendDot color={VIOLET} label="As feature" /></>}
            table={{ headers: ['Artist', 'Lead (M)', 'Feature (M)'], rows: top.map((a) => [a.name, a.lead, a.feature]) }}>
            <ColumnChart stacked data={top.map((a) => ({ name: a.name, lead: a.lead ?? 0, feature: a.feature ?? 0 }))} xKey="name" xFormat={(v) => v.split(' ')[0]} xInterval={0}
              series={[{ key: 'lead', name: 'As lead', color: BRAND }, { key: 'feature', name: 'As feature', color: VIOLET }]} format={(n) => fmtStreams(n, 0)} />
          </ChartCard>

          <Card className="mt-4 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold">Artist stream roles</h3>
              <Badge tone="brand">Sortable</Badge>
            </div>
            <DataTable caption="Lead and feature streams by artist" rows={rows} rowKey={(a) => a.id} columns={columns} defaultSort={{ key: 'total', dir: 'desc' }} onRowClick={(a) => nav(`/artists?id=${a.id}`)} />
          </Card>
        </>
      )}
    </>
  )
}
