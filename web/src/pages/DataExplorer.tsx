import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Columns3, Download, FileDown } from 'lucide-react'
import { useData } from '../context/DataContext'
import { FilterBar } from '../components/layout/FilterBar'
import { Button, Card, PageHeader, Note } from '../components/ui/primitives'
import { NoRows } from '../components/ui/NoRows'
import { DataTable, type Column } from '../components/ui/DataTable'
import { downloadText, toCsv } from '../lib/csv'
import { fmtMillions, fmtPct } from '../lib/format'
import type { Artist } from '../lib/types'

interface Col { key: string; header: string; csv: string; get: (a: Artist) => string | number | null; text?: boolean; fmt?: (a: Artist) => string; defaultOn: boolean; hide?: 'sm' | 'md' | 'lg' }

const COLS: Col[] = [
  { key: 'name', header: 'Artist', csv: 'Artist Name', get: (a) => a.name, text: true, defaultOn: true },
  { key: 'genre', header: 'Genre', csv: 'Primary Genre', get: (a) => a.genre, text: true, defaultOn: true, hide: 'sm' },
  { key: 'country', header: 'Country', csv: 'Country of Origin', get: (a) => a.country, text: true, defaultOn: true, hide: 'md' },
  { key: 'language', header: 'Language', csv: 'Primary Language', get: (a) => a.language, text: true, defaultOn: false },
  { key: 'type', header: 'Type', csv: 'Artist Type', get: (a) => a.type, text: true, defaultOn: false },
  { key: 'sex', header: 'Sex', csv: 'Sex', get: (a) => a.sex, text: true, defaultOn: false },
  { key: 'debut', header: 'Debut', csv: 'Debut Year', get: (a) => a.debut, fmt: (a) => (a.debut == null ? 'n/a' : String(a.debut)), defaultOn: true, hide: 'lg' },
  { key: 'total', header: 'Total (M)', csv: 'Total Streams (in millions)', get: (a) => a.total, fmt: (a) => fmtMillions(a.total), defaultOn: true },
  { key: 'lead', header: 'Lead (M)', csv: 'Lead Streams (in millions)', get: (a) => a.lead, fmt: (a) => fmtMillions(a.lead), defaultOn: true, hide: 'lg' },
  { key: 'feature', header: 'Feature (M)', csv: 'Feature Streams (in millions)', get: (a) => a.feature, fmt: (a) => fmtMillions(a.feature), defaultOn: false },
  { key: 'solo', header: 'Solo (M)', csv: 'Solo Streams (in millions)', get: (a) => a.solo, fmt: (a) => fmtMillions(a.solo), defaultOn: true, hide: 'md' },
  { key: 'soloPct', header: '% solo', csv: '% of Solo Streams', get: (a) => a.soloPct, fmt: (a) => fmtPct(a.soloPct), defaultOn: false },
  { key: 'collab', header: 'Collab (M)', csv: 'Collaborative Streams (in millions)', get: (a) => a.collab, fmt: (a) => fmtMillions(a.collab), defaultOn: true, hide: 'md' },
  { key: 'collabPct', header: '% collab', csv: '% of Collaborative Streams', get: (a) => a.collabPct, fmt: (a) => fmtPct(a.collabPct), defaultOn: false },
]

export default function DataExplorer() {
  const { rows, artists, activeCount } = useData()
  const nav = useNavigate()
  const [on, setOn] = useState<string[]>(COLS.filter((c) => c.defaultOn).map((c) => c.key))
  const [done, setDone] = useState<string | null>(null)

  const columns: Column<Artist>[] = useMemo(() => COLS.filter((c) => on.includes(c.key)).map((c) => ({
    key: c.key, header: c.header, hideBelow: c.hide, align: c.text ? 'left' : 'right', sortValue: (a) => c.get(a),
    render: (a) => (c.text ? (c.key === 'name' ? <span className="font-semibold">{a.name}</span> : String(c.get(a))) : c.fmt!(a)),
  })), [on])

  const exportRows = (list: Artist[], name: string) => {
    downloadText(name, toCsv(list, COLS.map((c) => ({ header: c.csv, get: c.get }))))
    setDone(`Downloaded ${list.length.toLocaleString('en-US')} artists to ${name}`)
    setTimeout(() => setDone(null), 4000)
  }
  const toggle = (k: string) => setOn((cur) => (cur.includes(k) ? (cur.length > 1 ? cur.filter((x) => x !== k) : cur) : [...cur, k]))

  return (
    <>
      <PageHeader title="Data Explorer" description="Browse every artist record, sort any column, and export exactly what you see." />
      <FilterBar />
      <Card className="p-4">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <details className="relative">
            <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-2 rounded-full border border-white/20 px-3.5 text-[13px] font-semibold hover:border-white/60 hover:bg-white/5"><Columns3 size={14} />Columns ({on.length})</summary>
            <div className="absolute z-30 mt-2 max-h-72 w-60 overflow-y-auto rounded-xl border border-white/10 bg-[#181a1b] p-2 shadow-2xl">
              {COLS.map((c) => (
                <label key={c.key} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-white/8">
                  <input type="checkbox" checked={on.includes(c.key)} onChange={() => toggle(c.key)} className="size-4 accent-[#1ed760]" />{c.header}
                </label>
              ))}
            </div>
          </details>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button size="sm" variant="primary" disabled={!rows.length} onClick={() => exportRows(rows, activeCount ? 'spotify-pulse-filtered.csv' : 'spotify-pulse-all.csv')}><Download size={14} />Export {activeCount ? 'filtered' : 'all'} CSV</Button>
            {activeCount > 0 && <Button size="sm" variant="outline" onClick={() => exportRows(artists, 'spotify-pulse-all.csv')}><FileDown size={14} />Export all {artists.length}</Button>}
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">{done ?? ''}</p>
        {done && <p className="mb-3 text-sm font-semibold text-brand">{done}</p>}
        {!rows.length ? <NoRows /> : <DataTable caption="Artist records" rows={rows} rowKey={(a) => a.id} columns={columns} defaultSort={{ key: 'total', dir: 'desc' }} pageSize={15} onRowClick={(a) => nav(`/artists?id=${a.id}`)} />}
      </Card>
      <div className="mt-3"><Note>Stream values are in millions, as in the source file. Missing values show as n/a and always sort last. CSV cells that start with a formula character are escaped.</Note></div>
    </>
  )
}
