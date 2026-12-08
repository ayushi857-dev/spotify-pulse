// Dark-surface chart tokens. Categorical order is the validated set (see README, "Chart colour system").
export const BRAND = '#1ed760'
export const VIOLET = '#9887ef'
export const CAT = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263']
export const MUTED_BAR = '#3a3f41'
export const GRID = 'rgba(255,255,255,0.06)'
export const AXIS = { fill: '#9ba4a0', fontSize: 12 }
export const AXIS_LINE = { stroke: 'rgba(255,255,255,0.12)' }

/** Stable color per entity so filters never repaint the survivors. */
export function colorFor(name: string, order: string[]): string {
  const i = order.indexOf(name)
  return i < 0 || i >= CAT.length ? '#6b7471' : CAT[i]
}

export const ANIM = { isAnimationActive: typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches, animationDuration: 600 }

/** Sequential ramp for heat cells, one hue, dark to bright. */
export function ramp(t: number): string {
  const x = Math.max(0, Math.min(1, t))
  const a = [24, 52, 40]
  const b = [30, 215, 96]
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * x))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

/** Diverging colour for correlation, violet (negative) to neutral to green (positive). */
export function diverge(r: number | null): string {
  if (r == null) return '#1b1d1e'
  const t = Math.min(1, Math.abs(r))
  const neutral = [34, 37, 38]
  const end = r >= 0 ? [30, 215, 96] : [152, 135, 239]
  const c = neutral.map((v, i) => Math.round(v + (end[i] - v) * t))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}
