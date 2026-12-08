import { useState } from 'react'
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { MultiSelect } from '../ui/MultiSelect'
import { RangeSlider } from '../ui/RangeSlider'
import { Button, Card, cx } from '../ui/primitives'

/** Shared filters. They apply to every dashboard page. */
export function FilterBar({ show = ['search', 'genre', 'country', 'language', 'type', 'sex', 'debut'] }: { show?: string[] }) {
  const { filters, setFilters, resetFilters, options, activeCount, rows, artists, debutFull } = useData()
  const [open, setOpen] = useState(false)
  const has = (k: string) => show.includes(k)
  return (
    <Card className="mb-6 p-3 sm:p-4" aria-label="Filters">
      <div className="flex flex-wrap items-center gap-3">
        {has('search') && (
          <div className="relative min-w-[200px] flex-1 basis-60">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => setFilters({ query: e.target.value })}
              placeholder="Search artist, genre or country"
              aria-label="Search artists, genres or countries"
              className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-9 text-sm outline-none placeholder:text-faint focus:border-brand/60"
            />
            {filters.query && <button type="button" aria-label="Clear search" onClick={() => setFilters({ query: '' })} className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-faint hover:bg-white/10 hover:text-fg"><X size={14} /></button>}
          </div>
        )}
        <Button variant="outline" size="sm" className="lg:hidden" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <SlidersHorizontal size={14} />Filters{activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] text-ink">{activeCount}</span>}
        </Button>
        <p className="num ml-auto text-[13px] text-muted" role="status" aria-live="polite">
          <span className="font-bold text-fg">{rows.length.toLocaleString('en-US')}</span> of {artists.length.toLocaleString('en-US')} artists
        </p>
        <Button variant="ghost" size="sm" onClick={resetFilters} disabled={activeCount === 0} aria-label="Reset all filters"><RotateCcw size={14} />Reset</Button>
      </div>
      <div className={cx('mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6', open ? 'grid' : 'hidden lg:grid')}>
        {has('genre') && <MultiSelect label="Genre" options={options.genres} value={filters.genres} onChange={(genres) => setFilters({ genres })} />}
        {has('country') && <MultiSelect label="Country" options={options.countries} value={filters.countries} onChange={(countries) => setFilters({ countries })} />}
        {has('language') && <MultiSelect label="Language" options={options.languages} value={filters.languages} onChange={(languages) => setFilters({ languages })} />}
        {has('type') && <MultiSelect label="Artist type" options={options.types} value={filters.types} onChange={(types) => setFilters({ types })} searchable={false} />}
        {has('sex') && <MultiSelect label="Sex" options={options.sexes} value={filters.sexes} onChange={(sexes) => setFilters({ sexes })} searchable={false} />}
        {has('debut') && <RangeSlider label="Debut year" min={debutFull[0]} max={debutFull[1]} value={filters.debut} onChange={(debut) => setFilters({ debut })} />}
      </div>
    </Card>
  )
}
