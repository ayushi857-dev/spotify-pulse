import { useState, type ReactNode } from 'react'
import { Download, Table2, BarChart3 } from 'lucide-react'
import { Card, cx } from '../ui/primitives'
import { downloadText, toCsv } from '../../lib/csv'

export interface ChartTable { headers: string[]; rows: (string | number | null)[][] }

/** Wraps a chart with a title, an accessible table view and a CSV download of exactly what the chart plots. */
export function ChartCard({ title, subtitle, children, table, height = 320, className, legend, csvName }: {
  title: string; subtitle?: string; children: ReactNode; table?: ChartTable; height?: number; className?: string; legend?: ReactNode; csvName?: string
}) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const exportCsv = () => {
    if (!table) return
    const cols = table.headers.map((h, i) => ({ header: h, get: (r: (string | number | null)[]) => r[i] }))
    downloadText(`${csvName ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`, toCsv(table.rows, cols))
  }
  return (
    <Card className={cx('flex flex-col p-5', className)}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold leading-tight">{title}</h3>
          {subtitle && <p className="mt-1 text-[13px] leading-snug text-muted">{subtitle}</p>}
        </div>
        {table && (
          <div className="flex shrink-0 gap-1">
            <button type="button" onClick={() => setView(view === 'chart' ? 'table' : 'chart')} aria-pressed={view === 'table'} aria-label={view === 'chart' ? `Show ${title} as a table` : `Show ${title} as a chart`} title={view === 'chart' ? 'View as table' : 'View as chart'} className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-fg">
              {view === 'chart' ? <Table2 size={16} /> : <BarChart3 size={16} />}
            </button>
            <button type="button" onClick={exportCsv} aria-label={`Download ${title} data as CSV`} title="Download CSV" className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-fg"><Download size={16} /></button>
          </div>
        )}
      </div>
      {legend && <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">{legend}</div>}
      {view === 'chart' || !table ? (
        <div style={{ height }} className="min-h-0 w-full">{children}</div>
      ) : (
        <div style={{ maxHeight: height }} className="overflow-auto rounded-lg border border-white/8">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-[#181a1b]"><tr>{table.headers.map((h) => <th key={h} className="px-3 py-2 font-semibold text-muted">{h}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, i) => <tr key={i} className="border-t border-white/6">{r.map((c, j) => <td key={j} className="num px-3 py-1.5">{typeof c === 'number' ? c.toLocaleString('en-US', { maximumFractionDigits: 2 }) : c ?? 'n/a'}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

export function LegendDot({ color, label }: { color: string; label: string }) {
  return <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: color }} />{label}</span>
}
