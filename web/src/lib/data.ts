import type { Analysis, Artist, Meta } from './types'

const BASE = (import.meta.env.VITE_DATA_BASE as string | undefined) ?? './data'

export interface LoadedData {
  artists: Artist[]
  meta: Meta
  analysis: Analysis
  /** Problems found while validating the JSON at load time. */
  loadWarnings: string[]
}

const NUM_OPTIONAL = ['debut', 'lead', 'feature', 'solo', 'soloPct', 'collab', 'collabPct'] as const
const TEXT = ['id', 'name', 'sex', 'country', 'language', 'genre', 'type'] as const

async function getJson<T>(file: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE}/${file}`, { cache: 'no-cache' })
  } catch {
    throw new Error(`Could not reach ${file}. Check your connection, then try again.`)
  }
  if (!res.ok) {
    throw new Error(`Could not load ${file} (HTTP ${res.status}). Run "python pipeline/build_data.py" to regenerate the data files.`)
  }
  try {
    return (await res.json()) as T
  } catch {
    throw new Error(`${file} is not valid JSON. Run "python pipeline/build_data.py" to regenerate it.`)
  }
}

/** Keeps only well-formed records and reports how many were rejected. */
export function sanitizeArtists(raw: unknown): { artists: Artist[]; rejected: number } {
  if (!Array.isArray(raw)) throw new Error('artists.json must contain a list of artists.')
  const artists: Artist[] = []
  let rejected = 0
  for (const item of raw) {
    const r = item as Record<string, unknown>
    const textOk = r && TEXT.every((k) => typeof r[k] === 'string' && (r[k] as string).length > 0)
    const totalOk = r && typeof r.total === 'number' && Number.isFinite(r.total) && r.total >= 0
    if (!textOk || !totalOk) { rejected++; continue }
    const rec = { ...r } as Record<string, unknown>
    for (const k of NUM_OPTIONAL) {
      const v = rec[k]
      rec[k] = typeof v === 'number' && Number.isFinite(v) ? v : null
    }
    artists.push(rec as unknown as Artist)
  }
  return { artists, rejected }
}

export async function loadAll(): Promise<LoadedData> {
  const [rawArtists, meta, analysis] = await Promise.all([
    getJson<unknown>('artists.json'),
    getJson<Meta>('meta.json'),
    getJson<Analysis>('analysis.json'),
  ])
  const { artists, rejected } = sanitizeArtists(rawArtists)
  const loadWarnings: string[] = []
  if (rejected) loadWarnings.push(`${rejected} record(s) in artists.json were malformed and skipped.`)
  if (!artists.length) throw new Error('artists.json has no usable records.')
  return { artists, meta, analysis, loadWarnings }
}
