import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadAll, type LoadedData } from '../lib/data'
import { applyFilters, countActive, defaultFilters, uniqueSorted } from '../lib/filters'
import type { Artist, Filters } from '../lib/types'

type Status = 'loading' | 'error' | 'ready'

interface Ctx {
  status: Status
  error: string | null
  reload: () => void
  data: LoadedData | null
  artists: Artist[]
  rows: Artist[]
  filters: Filters
  setFilters: (patch: Partial<Filters>) => void
  resetFilters: () => void
  activeCount: number
  debutFull: [number, number]
  options: { genres: string[]; countries: string[]; languages: string[]; types: string[]; sexes: string[] }
}

const DataCtx = createContext<Ctx | null>(null)
const EMPTY: Artist[] = []

export function DataProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<LoadedData | null>(null)
  const [filters, setFiltersState] = useState<Filters>(defaultFilters([1900, 2100]))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    loadAll()
      .then((d) => {
        if (cancelled) return
        const years = d.artists.map((a) => a.debut).filter((y): y is number => y != null)
        const range: [number, number] = years.length ? [Math.min(...years), Math.max(...years)] : [1900, 2100]
        setFiltersState(defaultFilters(range))
        setData(d)
        setStatus('ready')
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Something went wrong while loading the data.')
        setStatus('error')
      })
    return () => { cancelled = true }
  }, [attempt])

  const artists = data?.artists ?? EMPTY
  const debutFull = useMemo<[number, number]>(() => {
    const years = artists.map((a) => a.debut).filter((y): y is number => y != null)
    return years.length ? [Math.min(...years), Math.max(...years)] : [1900, 2100]
  }, [artists])

  const rows = useMemo(() => applyFilters(artists, filters), [artists, filters])
  const options = useMemo(() => ({
    genres: uniqueSorted(artists.map((a) => a.genre)),
    countries: uniqueSorted(artists.map((a) => a.country)),
    languages: uniqueSorted(artists.map((a) => a.language)),
    types: uniqueSorted(artists.map((a) => a.type)),
    sexes: uniqueSorted(artists.map((a) => a.sex)),
  }), [artists])

  const setFilters = useCallback((patch: Partial<Filters>) => setFiltersState((f) => ({ ...f, ...patch })), [])
  const resetFilters = useCallback(() => setFiltersState(defaultFilters(debutFull)), [debutFull])
  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  const value: Ctx = {
    status, error, reload, data, artists, rows, filters, setFilters, resetFilters,
    activeCount: countActive(filters, debutFull), debutFull, options,
  }
  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>
}

export function useData(): Ctx {
  const c = useContext(DataCtx)
  if (!c) throw new Error('useData must be used inside DataProvider')
  return c
}
