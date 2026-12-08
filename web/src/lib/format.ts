// All stream values in the dataset are in millions.
export function fmtStreams(m: number | null | undefined, digits = 1): string {
  if (m == null || !Number.isFinite(m)) return 'n/a'
  const abs = Math.abs(m)
  if (abs >= 1_000_000) return `${(m / 1_000_000).toFixed(digits)}T`
  if (abs >= 1000) return `${(m / 1000).toFixed(digits)}B`
  if (abs >= 100) return `${m.toFixed(0)}M`
  return `${m.toFixed(digits)}M`
}

export function fmtMillions(m: number | null | undefined): string {
  if (m == null || !Number.isFinite(m)) return 'n/a'
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })}M`
}

export function fmtInt(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return 'n/a'
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

export function fmtPct(n: number | null | undefined, digits = 1): string {
  if (n == null || !Number.isFinite(n)) return 'n/a'
  return `${n.toFixed(digits)}%`
}

export function fmtNum(n: number | null | undefined, digits = 2): string {
  if (n == null || !Number.isFinite(n)) return 'n/a'
  return n.toFixed(digits)
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`
}
