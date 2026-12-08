import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { sanitizeArtists } from './data'
import { applyFilters, defaultFilters } from './filters'
import { csvCell, toCsv } from './csv'
import { correlationMatrix, groupBy, pearson, percentileRank, summarize } from './stats'
import type { Analysis } from './types'

const dir = resolve(__dirname, '../../public/data')
const read = (f: string) => JSON.parse(readFileSync(resolve(dir, f), 'utf-8'))
const analysis: Analysis = read('analysis.json')
const { artists, rejected } = sanitizeArtists(read('artists.json'))

describe('data loading', () => {
  it('accepts every pipeline record', () => {
    expect(rejected).toBe(0)
    expect(artists.length).toBe(analysis.summary.artists)
  })
  it('rejects malformed records and nulls bad optional numbers', () => {
    const out = sanitizeArtists([{ id: 'a', name: 'A', sex: 'x', country: 'c', language: 'l', genre: 'g', type: 'Solo', total: 5, debut: 'oops' }, { id: 'b' }])
    expect(out.rejected).toBe(1)
    expect(out.artists[0].debut).toBeNull()
  })
})

describe('parity with pandas reference analysis', () => {
  const s = summarize(artists)
  it('summary statistics', () => {
    expect(s.total).toBeCloseTo(analysis.summary.totalStreams, 0)
    expect(s.mean!).toBeCloseTo(analysis.summary.mean, 1)
    expect(s.median!).toBeCloseTo(analysis.summary.median, 1)
    expect(s.std!).toBeCloseTo(analysis.summary.std, 1)
    expect(s.p90!).toBeCloseTo(analysis.summary.p90, 1)
    expect(s.max).toBeCloseTo(analysis.summary.max, 1)
    expect(s.min).toBeCloseTo(analysis.summary.min, 1)
  })
  it('solo vs collaborative split', () => {
    expect(s.soloShare!).toBeCloseTo(analysis.soloVsCollab.soloShare, 2)
  })
  it('genre, country and language aggregates', () => {
    for (const [key, ref] of [['genre', analysis.genres], ['country', analysis.countries], ['language', analysis.languages]] as const) {
      const got = new Map(groupBy(artists, (a) => a[key]).map((g) => [g.name, g]))
      expect(got.size).toBe(ref.length)
      for (const r of ref) {
        const g = got.get(r.name)!
        expect(g.artists).toBe(r.artists)
        expect(g.mean).toBeCloseTo(r.mean, 1)
        expect(g.median).toBeCloseTo(r.median, 1)
        expect(g.total).toBeCloseTo(r.total, 0)
      }
    }
  })
  it('correlation matrix', () => {
    const cols = analysis.correlation.columns as (keyof (typeof artists)[number])[]
    const m = correlationMatrix(artists, cols)
    for (let i = 0; i < cols.length; i++)
      for (let j = 0; j < cols.length; j++) expect(m[i][j]!).toBeCloseTo(analysis.correlation.matrix[i][j], 3)
  })
})

describe('helpers', () => {
  it('pearson handles perfect, missing and degenerate input', () => {
    expect(pearson([1, 2, 3, 4], [2, 4, 6, 8])).toBeCloseTo(1)
    expect(pearson([1, 2, null, 4], [2, 4, 6, 8])).toBeCloseTo(1)
    expect(pearson([1, 1, 1], [1, 2, 3])).toBeNull()
  })
  it('percentile rank', () => {
    expect(percentileRank([1, 2, 3, 4], 4)).toBe(100)
    expect(percentileRank([1, 2, 3, 4], 2)).toBe(50)
  })
  it('filters combine and can be empty', () => {
    const full: [number, number] = [1900, 2100]
    const f = { ...defaultFilters(full), genres: ['Pop'] }
    const pop = applyFilters(artists, f)
    expect(pop.length).toBeGreaterThan(0)
    expect(pop.every((a) => a.genre === 'Pop')).toBe(true)
    expect(applyFilters(artists, { ...f, query: 'zzzz-no-such-artist' })).toHaveLength(0)
  })
  it('csv escapes quotes, commas and formula injection', () => {
    expect(csvCell('a,"b"')).toBe('"a,""b"""')
    expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)")
    expect(csvCell(-5)).toBe('-5')
    expect(toCsv([{ n: 'x' }], [{ header: 'N', get: (r) => r.n }])).toBe('N\r\nx')
  })
})
