import type { Artist, Filters } from './types'

export function defaultFilters(debutRange: [number, number]): Filters {
  return { query: '', genres: [], countries: [], languages: [], types: [], sexes: [], debut: debutRange }
}

export function applyFilters(rows: Artist[], f: Filters): Artist[] {
  const q = f.query.trim().toLowerCase()
  return rows.filter((r) => {
    if (q && !(r.name.toLowerCase().includes(q) || r.genre.toLowerCase().includes(q) || r.country.toLowerCase().includes(q))) return false
    if (f.genres.length && !f.genres.includes(r.genre)) return false
    if (f.countries.length && !f.countries.includes(r.country)) return false
    if (f.languages.length && !f.languages.includes(r.language)) return false
    if (f.types.length && !f.types.includes(r.type)) return false
    if (f.sexes.length && !f.sexes.includes(r.sex)) return false
    // Artists with no debut year are kept unless the range was narrowed.
    if (r.debut != null && (r.debut < f.debut[0] || r.debut > f.debut[1])) return false
    return true
  })
}

export function countActive(f: Filters, full: [number, number]): number {
  return (
    (f.query.trim() ? 1 : 0) +
    (f.genres.length ? 1 : 0) +
    (f.countries.length ? 1 : 0) +
    (f.languages.length ? 1 : 0) +
    (f.types.length ? 1 : 0) +
    (f.sexes.length ? 1 : 0) +
    (f.debut[0] !== full[0] || f.debut[1] !== full[1] ? 1 : 0)
  )
}

export function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b))
}
