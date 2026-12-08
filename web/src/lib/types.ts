export type Num = number | null

export interface Artist {
  id: string
  name: string
  sex: string
  country: string
  language: string
  genre: string
  type: string
  debut: Num
  total: number
  lead: Num
  feature: Num
  solo: Num
  soloPct: Num
  collab: Num
  collabPct: Num
}

export interface GroupRef {
  name: string
  artists: number
  total: number
  mean: number
  median: number
  max: number
}

export interface Analysis {
  summary: {
    artists: number; totalStreams: number; mean: number; median: number; min: number; max: number
    std: number; p90: number; genres: number; countries: number; languages: number
  }
  soloVsCollab: { solo: number; collab: number; soloShare: number; collabShare: number }
  topArtists: { name: string; genre: string; total: number }[]
  genres: GroupRef[]
  countries: GroupRef[]
  languages: GroupRef[]
  artistTypes: GroupRef[]
  correlation: { columns: string[]; matrix: number[][] }
}

export interface ValidationIssue {
  level: 'info' | 'warn' | 'error'
  code: string
  message: string
  count?: number
  examples?: string[]
}

export interface Meta {
  dataset: { file: string; sha256: string; debutYearMin: number; debutYearMax: number; unit: string }
  validation: {
    summary: { rawRows: number; cleanRows: number; droppedRows: number; columns: number; missingValues: number }
    issues: ValidationIssue[]
    passedChecks: { code: string; message: string }[]
  }
  columns: Record<string, string>
  unavailable: { metric: string; reason: string }[]
  tolerances: { soloCollabMillions: number; leadFeatureRelative: number; percentagePoints: number }
}

export interface Filters {
  query: string
  genres: string[]
  countries: string[]
  languages: string[]
  types: string[]
  sexes: string[]
  debut: [number, number]
}

export interface GroupStat {
  name: string
  artists: number
  total: number
  mean: number
  median: number
  max: number
  topArtist: string
  soloShare: number | null
  collabShare: number | null
}
