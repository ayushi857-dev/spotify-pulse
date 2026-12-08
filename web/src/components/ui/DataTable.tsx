import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react'
import { cx } from './primitives'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  sortValue?: (row: T) => string | number | null
  align?: 'left' | 'right'
  className?: string
  hideBelow?: 'sm' | 'md' | 'lg'
}

const hide = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' }

export function DataTable<T>({ rows, columns, rowKey, defaultSort, pageSize = 15, onRowClick, caption, pageSizes = [10, 15, 25, 50] }: {
  rows: T[]; columns: Column<T>[]; rowKey: (r: T) => string; defaultSort?: { key: string; dir: 'asc' | 'desc' }
  pageSize?: number; onRowClick?: (r: T) => void; caption: string; pageSizes?: number[]
}) {
  const [sort, setSort] = useState(defaultSort ?? null)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(pageSize)

  const sorted = useMemo(() => {
    if (!sort) return rows
    const col = columns.find((c) => c.key === sort.key)
    if (!col?.sortValue) return rows
    const get = col.sortValue
    const dir = sort.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const x = get(a), y = get(b)
      if (x == null && y == null) return 0
      if (x == null) return 1 // missing values always last
      if (y == null) return -1
      return (typeof x === 'string' && typeof y === 'string' ? x.localeCompare(y) : (x as number) - (y as number)) * dir
    })
  }, [rows, sort, columns])

  const pages = Math.max(1, Math.ceil(sorted.length / size))
  useEffect(() => { if (page > pages - 1) setPage(0) }, [pages, page])
  const visible = sorted.slice(page * size, page * size + size)

  const toggle = (key: string) => setSort((s) => (s?.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }))

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-white/8">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-white/[0.04]">
            <tr>
              {columns.map((c) => {
                const active = sort?.key === c.key
                return (
                  <th key={c.key} scope="col" aria-sort={active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : c.sortValue ? 'none' : undefined} className={cx('whitespace-nowrap px-3 py-2.5 font-semibold text-muted', c.align === 'right' && 'text-right', c.hideBelow && hide[c.hideBelow])}>
                    {c.sortValue ? (
                      <button type="button" onClick={() => toggle(c.key)} className={cx('inline-flex items-center gap-1 rounded hover:text-fg', active && 'text-fg', c.align === 'right' && 'flex-row-reverse')}>
                        {c.header}
                        {active ? (sort!.dir === 'asc' ? <ArrowUp size={13} className="text-brand" /> : <ArrowDown size={13} className="text-brand" />) : <ArrowDown size={13} className="opacity-0" />}
                      </button>
                    ) : c.header}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={rowKey(r)} onClick={onRowClick ? () => onRowClick(r) : undefined} onKeyDown={onRowClick ? (e) => { if (e.key === 'Enter') onRowClick(r) } : undefined} tabIndex={onRowClick ? 0 : undefined} className={cx('border-t border-white/6 transition-colors', onRowClick && 'cursor-pointer hover:bg-white/[0.05] focus-visible:bg-white/[0.07]')}>
                {columns.map((c) => <td key={c.key} className={cx('px-3 py-2.5', c.align === 'right' && 'num text-right', c.hideBelow && hide[c.hideBelow], c.className)}>{c.render(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
        <span className="num">{sorted.length === 0 ? '0 rows' : `${page * size + 1} to ${Math.min(sorted.length, page * size + size)} of ${sorted.length.toLocaleString('en-US')}`}</span>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2">Rows
            <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0) }} className="h-8 rounded-lg border border-white/10 bg-white/5 px-2 text-fg">
              {pageSizes.map((n) => <option key={n} value={n} className="bg-[#181a1b]">{n}</option>)}
            </select>
          </label>
          <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="grid size-8 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30"><ChevronLeft size={16} /></button>
          <span className="num">Page {page + 1} of {pages}</span>
          <button type="button" aria-label="Next page" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} className="grid size-8 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30"><ChevronRight size={16} /></button>
        </div>
      </div>
    </div>
  )
}
