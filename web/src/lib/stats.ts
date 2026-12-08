import type { Artist, GroupStat, Num } from './types'

export const present = (v: Num | undefined): v is number => v != null && Number.isFinite(v)

export function sum(xs: number[]): number {
  let s = 0
  for (const x of xs) s += x
  return s
}

export function mean(xs: number[]): number | null {
  return xs.length ? sum(xs) / xs.length : null
}

export function quantile(sorted: number[], q: number): number | null {
  if (!sorted.length) return null
  const pos = (sorted.length - 1) * q
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}

export function median(xs: number[]): number | null {
  return quantile([...xs].sort((a, b) => a - b), 0.5)
}

/** Population standard deviation (matches np.std with ddof=0 used in the original script). */
export function std(xs: number[]): number | null {
  const m = mean(xs)
  if (m == null) return null
  return Math.sqrt(sum(xs.map((x) => (x - m) ** 2)) / xs.length)
}

export function pearson(xs: Num[], ys: Num[]): number | null {
  const a: number[] = []
  const b: number[] = []
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i]
    const y = ys[i]
    if (present(x) && present(y)) { a.push(x); b.push(y) }
  }
  if (a.length < 3) return null
  const ma = sum(a) / a.length
  const mb = sum(b) / b.length
  let num = 0, da = 0, db = 0
  for (let i = 0; i < a.length; i++) {
    num += (a[i] - ma) * (b[i] - mb)
    da += (a[i] - ma) ** 2
    db += (b[i] - mb) ** 2
  }
  if (da === 0 || db === 0) return null
  return num / Math.sqrt(da * db)
}

export function summarize(rows: Artist[]) {
  const totals = rows.map((r) => r.total)
  const sorted = [...totals].sort((a, b) => a - b)
  const solo = sum(rows.map((r) => r.solo).filter(present))
  const collab = sum(rows.map((r) => r.collab).filter(present))
  const split = solo + collab
  return {
    artists: rows.length,
    total: sum(totals),
    mean: mean(totals),
    median: quantile(sorted, 0.5),
    min: sorted[0] ?? null,
    max: sorted[sorted.length - 1] ?? null,
    std: std(totals),
    p90: quantile(sorted, 0.9),
    genres: new Set(rows.map((r) => r.genre)).size,
    countries: new Set(rows.map((r) => r.country)).size,
    languages: new Set(rows.map((r) => r.language)).size,
    solo,
    collab,
    soloShare: split > 0 ? (solo / split) * 100 : null,
    collabShare: split > 0 ? (collab / split) * 100 : null,
  }
}

export function groupBy(rows: Artist[], key: (a: Artist) => string): GroupStat[] {
  const map = new Map<string, Artist[]>()
  for (const r of rows) {
    const k = key(r)
    const arr = map.get(k)
    if (arr) arr.push(r)
    else map.set(k, [r])
  }
  const out: GroupStat[] = []
  for (const [name, list] of map) {
    const totals = list.map((r) => r.total)
    const solo = sum(list.map((r) => r.solo).filter(present))
    const collab = sum(list.map((r) => r.collab).filter(present))
    const split = solo + collab
    const top = list.reduce((a, b) => (b.total > a.total ? b : a))
    out.push({
      name,
      artists: list.length,
      total: sum(totals),
      mean: sum(totals) / list.length,
      median: median(totals) ?? 0,
      max: top.total,
      topArtist: top.name,
      soloShare: split > 0 ? (solo / split) * 100 : null,
      collabShare: split > 0 ? (collab / split) * 100 : null,
    })
  }
  return out
}

export interface Bin { from: number; to: number; label: string; count: number }

export function histogram(values: number[], bins: number, min?: number, max?: number, fmt: (n: number) => string = (n) => String(Math.round(n))): Bin[] {
  if (!values.length) return []
  const lo = min ?? Math.min(...values)
  const hi = max ?? Math.max(...values)
  const width = (hi - lo) / bins || 1
  const out: Bin[] = Array.from({ length: bins }, (_, i) => ({
    from: lo + i * width,
    to: lo + (i + 1) * width,
    label: `${fmt(lo + i * width)} to ${fmt(lo + (i + 1) * width)}`,
    count: 0,
  }))
  for (const v of values) {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor((v - lo) / width)))
    out[idx].count++
  }
  return out
}

/** Share of artists (0..100) that stream less than or equal to this value. */
export function percentileRank(sortedTotals: number[], value: number): number {
  if (!sortedTotals.length) return 0
  let lo = 0, hi = sortedTotals.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (sortedTotals[mid] <= value) lo = mid + 1
    else hi = mid
  }
  return (lo / sortedTotals.length) * 100
}

export function correlationMatrix(rows: Artist[], fields: (keyof Artist)[]) {
  return fields.map((a) => fields.map((b) => (a === b ? 1 : pearson(rows.map((r) => r[a] as Num), rows.map((r) => r[b] as Num)))))
}

export function decadeOf(year: number): string {
  return `${Math.floor(year / 10) * 10}s`
}

/** Share of the total held by the top `n` rows (rows need not be sorted). */
export function topShare(values: number[], n: number): number | null {
  const total = sum(values)
  if (total <= 0) return null
  return (sum([...values].sort((a, b) => b - a).slice(0, n)) / total) * 100
}
