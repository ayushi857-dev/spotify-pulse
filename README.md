<p align="center">
  <img src="docs/assets/banner.svg" alt="Spotify Pulse banner" width="100%" />
</p>

<h1 align="center">Spotify Pulse</h1>
<p align="center"><b>A streaming intelligence platform built on top of a real, artist-level Spotify streaming dataset.</b></p>
<p align="center">
  <img alt="Built with React" src="https://img.shields.io/badge/React-19-1ed760?style=flat-square&logo=react&logoColor=white&labelColor=0a0b0b">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-1ed760?style=flat-square&logo=typescript&logoColor=white&labelColor=0a0b0b">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-1ed760?style=flat-square&logo=vite&logoColor=white&labelColor=0a0b0b">
  <img alt="Python" src="https://img.shields.io/badge/Python-pandas%20%2B%20NumPy-1ed760?style=flat-square&logo=python&logoColor=white&labelColor=0a0b0b">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-1ed760?style=flat-square&labelColor=0a0b0b">
</p>

> An independent analytics project. **Not affiliated with or endorsed by Spotify AB.** "Spotify" is used here only to describe the subject of the dataset.

---

## What this is

Spotify Pulse turns a 500-artist streaming dataset into a full analytics product: a Python validation and statistics pipeline, feeding a dark, animated, Spotify-inspired React dashboard with nine pages of real, filterable, exportable analysis.

It started from a single analysis script (`analysis/spotify_analysis.py`) that loaded the CSV with pandas, ran NumPy statistics, and plotted eight Matplotlib/Seaborn charts to disk. **That script still runs, unmodified in logic** (see [What was preserved](#what-was-preserved-vs-what-was-added)) — this project builds a production web app *around* it, re-deriving every one of its findings (and many more) in a tested, interactive form.

| | |
|---|---|
| ![Overview](docs/screenshots/overview.png) | ![Artist Intelligence](docs/screenshots/artists.png) |
| ![Collaboration Analysis](docs/screenshots/collaboration.png) | ![Global Trends](docs/screenshots/global.png) |

More screenshots: [Landing](docs/screenshots/landing.png) · [Track Explorer](docs/screenshots/tracks.png) · [Genre Insights](docs/screenshots/genres.png) · [Listening Patterns](docs/screenshots/patterns.png) · [Data Explorer](docs/screenshots/explorer.png) · [About](docs/screenshots/about.png) · mobile and tablet captures are in [`docs/screenshots/`](docs/screenshots/).

## Features

**Nine pages**, all built from the real dataset, all responsive, all keyboard accessible:

- **Landing** — a hero built from the 61 biggest real artists as an interactive bar pulse, plus live dataset stats
- **Overview** — KPI cards, top 10 artists, genre share donut, stream-distribution histogram, auto-generated insights
- **Track Explorer** — lead vs. feature stream analysis (the closest real signal to "tracks," clearly labelled as such)
- **Artist Intelligence** — search any artist, see rank/percentile/benchmarks, a percentile radar, head-to-head artist comparison, and "most similar artists"
- **Genre Insights** — rank genres by total/average/median/artist count, drill into any genre's roster
- **Global Trends** — countries of origin, languages, debut-decade cohorts, debut-year vs. streams scatter
- **Listening Patterns** — solo/balanced/collaboration-led archetypes, stream-mix histograms
- **Collaboration Analysis** — solo vs. collaborative split by genre and artist type, full Pearson correlation matrix
- **Data Explorer** — every record, column picker, sortable table, CSV export (filtered or full)
- **About** — the full data-validation report, column dictionary, and documented limitations

**Across every page:** genre/country/language/type/sex/debut-year filters that persist across navigation, search, sortable paginated tables, CSV export with formula-injection escaping, detailed tooltips, drill-downs, skeleton loaders, empty states, error states with retry, and an artist-jump search in the header.

**Never fabricated:** every number is computed from the dataset in the browser. Where the data cannot answer a question (track-level streams, listener counts, time-of-day patterns, revenue), the page says so explicitly instead of inventing a plausible-looking chart.

## Architecture

```mermaid
flowchart LR
    subgraph Source["Source data"]
        CSV["Spotify Streaming Performance Dataset.csv\n(500 artists, 14 columns)"]
    end

    subgraph Pipeline["Python pipeline"]
        Legacy["analysis/spotify_analysis.py\n(original script, preserved)"]
        Build["pipeline/build_data.py\nvalidate · clean · aggregate"]
    end

    subgraph Data["Generated data (web/public/data)"]
        Artists["artists.json\ncleaned records"]
        Analysis["analysis.json\npandas/NumPy reference stats"]
        Meta["meta.json\nvalidation report + column dictionary"]
    end

    subgraph Web["React + TypeScript app"]
        Loader["lib/data.ts\nfetch + runtime validation"]
        Context["DataContext\nfilters shared across pages"]
        Stats["lib/stats.ts\nbrowser-side statistics\n(tested against analysis.json)"]
        Pages["9 pages\nOverview · Tracks · Artists · Genres\nGlobal · Patterns · Collaboration\nExplorer · About"]
        Charts["Recharts + Framer Motion\nchart components"]
    end

    CSV --> Legacy
    CSV --> Build
    Build --> Artists & Analysis & Meta
    Artists & Analysis & Meta --> Loader --> Context --> Pages --> Charts
    Stats -. "parity-tested against" .-> Analysis
    Context --> Stats
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend framework | React 19, TypeScript (strict), Vite 8 |
| Styling | Tailwind CSS, hand-tuned dark design system |
| Motion | Framer Motion (page transitions, drawer, count-up KPIs) |
| Charts | Recharts (bars, scatter, pie, radar, area) with a custom correlation-matrix component |
| Icons | Lucide React |
| Routing | React Router (hash routing, so the build works from a plain static file server) |
| Data pipeline | Python, pandas, NumPy |
| Original analysis | Matplotlib, Seaborn (preserved as-is, see below) |
| Testing | Vitest — statistical parity tests between the TypeScript and pandas/NumPy implementations |

No backend/FastAPI service was needed: the dataset (500 rows) is small enough to ship as static JSON and compute entirely client-side, which also means every filter recomputes instantly with no network round trip. All processing is genuinely real — there is no mock or placeholder data anywhere in the app.

## What was preserved vs. what was added

This project was built **on top of** an existing analysis, not instead of it.

**Preserved, unchanged in logic:**
- `analysis/spotify_analysis.py` — the original pandas/NumPy/Matplotlib/Seaborn script. It still runs end to end and produces the same eight charts and six summary tables it always did, now under `outputs/`. The only changes are to *paths* (configurable via `SPOTIFY_DATA_PATH`, defaults to the repo's own data folder instead of a hardcoded local path) and the *Matplotlib backend* (switches to a non-interactive backend automatically when there's no display, so it runs headless/in CI — set `SPOTIFY_ANALYSIS_SHOW=1` to see the original `plt.show()` windows).
- The original CSV dataset, byte-for-byte (`data/raw/spotify_streaming_performance.csv`).

**Added:**
- `pipeline/build_data.py` — a new, more rigorous validation and export pipeline (see [Data pipeline](#data-pipeline--validation) below) that powers the web app.
- Everything under `web/` — the entire React application.
- `pipeline/`, `docs/`, this README, and the project's packaging (`.gitignore`, `requirements.txt`, `.env.example`).

Nothing was deleted. Nothing was replaced with mock data.

## Data pipeline & validation

`pipeline/build_data.py` reads the raw CSV and:

1. Trims whitespace from headers and cell values (the source file has a stray leading space on one header).
2. Coerces each column to its expected type; anything that fails to parse is logged and set to missing, never guessed.
3. Drops only (a) exact duplicate rows and (b) rows missing a field every metric depends on (name, genre, country, language, type, total streams) — nothing is imputed.
4. Runs structural checks: schema completeness, missing values, duplicate rows/names, negative streams, out-of-range debut years, percentages outside 0–100%.
5. Runs consistency checks: does `solo + collaborative` equal `total`? Does `lead + feature` equal `total` (within tolerance)? Do the stated percentages match the raw numbers? **One real anomaly survives this check** — Flo Rida's lead + feature streams differ from his total by about 89M (millions) — and it is surfaced in the app's About page rather than silently "fixed."
6. Computes the full reference analysis (summary statistics, solo/collaborative split, top artists, genre/country/language/artist-type aggregates, and the full Pearson correlation matrix) with pandas and NumPy, matching the methodology of the original script (including population standard deviation, `ddof=0`, as `np.std` uses by default).
7. Writes three JSON files consumed by the web app, plus a full validation report (every issue, every passed check, with counts and examples).

```bash
python pipeline/build_data.py
# Read 500 rows, kept 500.
#   [info] Trimmed stray whitespace from 1 column header(s): [' Artist Type'].
#   [warn] 1 artist(s) where lead + feature differs from total by more than 0.5%. ...
#   [info] 20 of 43 countries have a single artist, ...
#   [info] 9 of 23 genres have fewer than 5 artists.
# Wrote artists.json, analysis.json, meta.json to web/public/data
```

**Statistical parity is tested, not assumed.** `web/src/lib/stats.test.ts` loads the pipeline's own `analysis.json` and asserts that the TypeScript implementation (used for every filtered, in-browser recomputation) reproduces the pandas/NumPy numbers — summary stats, every genre/country/language aggregate, and the full correlation matrix — to a fraction of a percent.

## Dataset

**`Spotify Streaming Performance Dataset.csv`** — 500 rows, one per artist, 14 columns:

| Column | Description |
|---|---|
| Artist Name | Artist name |
| Sex | Male, Female, or Mixed (for groups) |
| Country of Origin | Artist's home country |
| Primary Language | Primary language of the catalogue |
| Primary Genre | One of 23 genres |
| Artist Type | Solo or Group |
| Debut Year | 1939–2023 — the only time field |
| Total Streams (in millions) | Lifetime total |
| Lead Streams / Feature Streams (in millions) | Split by billing role |
| Solo Streams / Collaborative Streams (in millions) | Split by recording type |
| % of Solo Streams / % of Collaborative Streams | Stated percentages |

All stream figures are **in millions** and are **lifetime totals**, not a time series. There is no track, album, listener, device, or timestamp data — see [Limitations](#limitations) for exactly what that rules out and how the app handles it.

## Project structure

```
spotify-pulse/
├── analysis/
│   └── spotify_analysis.py       # Original script, preserved (see above)
├── data/
│   └── raw/                      # The original CSV, unmodified
├── pipeline/
│   └── build_data.py             # Validation + JSON export for the web app
├── outputs/                      # Generated by analysis/spotify_analysis.py (charts/, summary/)
├── docs/
│   ├── screenshots/              # Real screenshots of the running app (desktop/tablet/mobile)
│   └── assets/                   # banner.svg / banner.png
├── web/                          # The React application
│   ├── public/data/              # artists.json, analysis.json, meta.json (generated)
│   ├── src/
│   │   ├── lib/                  # types, stats, format, filters, csv, data-loading
│   │   ├── context/               # DataContext (shared filters + loaded data)
│   │   ├── components/
│   │   │   ├── ui/                # primitives, tables, selects, sliders
│   │   │   ├── layout/            # app shell, nav, filter bar
│   │   │   └── charts/            # chart wrappers, tooltips, theme/palette
│   │   └── pages/                 # the 9 dashboard pages + landing + 404
│   ├── index.html, vite.config.ts, tailwind.config.js, tsconfig.json
│   └── package.json
├── requirements.txt               # Python deps for analysis/ and pipeline/
├── .env.example                   # Web app env vars
└── .gitignore
```

## Installation & running it

### Prerequisites
- Node.js 20+ and npm
- Python 3.10+ (only needed if you want to regenerate the data or rerun the original analysis)

### 1. Install Python dependencies (optional — the repo ships with generated data)
```bash
pip install -r requirements.txt
```

### 2. Regenerate the data (optional — `web/public/data/*.json` is already generated)
```bash
python pipeline/build_data.py
```

### 3. Run the original analysis script (optional, unchanged in behaviour)
```bash
python analysis/spotify_analysis.py
# charts -> outputs/charts/, tables -> outputs/summary/
```

### 4. Run the web app
```bash
cd web
npm install
npm run dev        # starts Vite on http://localhost:5173
```

### Other commands
```bash
npm run build       # type-check + production build to web/dist
npm run preview     # serve the production build locally
npm test            # run the statistical parity test suite (Vitest)
npm run typecheck   # TypeScript strict mode, no emit
```

The production build is a static site (hash-routed, relative asset paths) — `web/dist` can be served from any static host, a subfolder, or opened via `file://` with no server at all.

## API documentation

There is no backend API in this build — see [Architecture](#architecture) for why a 500-row dataset doesn't need one. The web app's only "API" is the static JSON contract the pipeline writes to `web/public/data/`:

| File | Shape | Consumed by |
|---|---|---|
| `artists.json` | `Artist[]` — one object per cleaned record | `lib/data.ts` → `DataContext` |
| `analysis.json` | Pre-computed summary/genre/country/language/correlation stats | `About` page, and the parity test suite |
| `meta.json` | Validation report, column dictionary, dataset fingerprint, documented limitations | `About` page |

If you do want to put a real API in front of this (e.g., to serve a larger or live-updating dataset), `pipeline/build_data.py`'s output schema is the contract to preserve — the frontend only depends on the shape of these three files, not on how they're produced.

## Analysis methodology

- **Aggregation**: genre/country/language/artist-type tables are grouped means, medians, sums, and maxes over `Total Streams`, computed identically in pandas (pipeline) and TypeScript (browser).
- **Correlation**: Pearson's r over complete-case pairs (rows missing either field are excluded from that pair only). `Total` is linked to `Solo`/`Collaborative`/`Lead`/`Feature` by construction (it's their sum), so those specific pairs are excluded from the "strongest relationships" summary to avoid presenting a tautology as a finding.
- **Percentiles**: linear-interpolation quantiles (NumPy's default method), matched in the browser implementation.
- **Standard deviation**: population standard deviation (`ddof=0`), matching the original script's `np.std(...)` call.
- **"Similar artists"**: a simple, transparent distance in log-total-streams and collaborative-share space, restricted to the same genre — explicitly documented in-app as "a simple distance, not a recommendation model."
- **Debut cohorts**: grouped by decade of `Debut Year`, the only time dimension available; the app is explicit that these are *cohort* comparisons, not a time series of streaming activity.

## Limitations

These are also shown directly in the app (Track Explorer, Global Trends, Listening Patterns headers, and the About page's validation report), not just here:

- **No track-level data.** One row = one artist's whole catalogue. "Track Explorer" uses lead-vs-feature stream role as the closest available proxy and says so.
- **No listener, session, device, or timestamp data.** "Listening Patterns" describes how *streams are mixed* (solo vs. collaborative, lead vs. feature), not how people actually listen.
- **No stream-date data.** The only time field is debut year; all "trend" views compare debut-year cohorts, not streams over time.
- **Country = artist origin, not listener location.** Global Trends is explicit that this measures where artists are *from*, not where their streams happen.
- **Sparse groups.** 20 of 43 countries and 9 of 23 genres have fewer than 5 (often exactly 1) artists — their averages are flagged in the UI and this report as unstable/unrepresentative.
- **One known data anomaly.** Flo Rida's lead + feature streams don't sum to his total (off by ~89M); shown as provided, flagged in the validation report, not silently corrected.
- **Lifetime totals, no snapshot date.** The dataset doesn't say when it was captured, so absolute numbers shouldn't be read as "current."

## Testing performed

- ✅ TypeScript strict-mode type-check (`tsc -b`) — passes with zero errors
- ✅ Vitest parity suite — 10 tests confirming browser statistics match the pandas/NumPy pipeline exactly (summary stats, every genre/country/language group, full correlation matrix) plus filter/CSV/sanitization edge cases
- ✅ Production build (`vite build`) — passes, code-split into vendor/charts/motion chunks
- ✅ Automated route sweep (Playwright) across all 9 pages + landing + a deliberately invalid route, at desktop (1440×900), tablet (834×1194), and mobile (390×844) — **0 console errors, 0 render failures** across all 33 checks
- ✅ Visual review of the resulting screenshots at all three breakpoints (see `docs/screenshots/`)
- ✅ The original `analysis/spotify_analysis.py` re-run end-to-end, headless, producing its original 8 charts + 6 summary tables with no changes to its analysis logic

## Roadmap

- [ ] Optional FastAPI service for a larger or live-refreshing dataset (schema already defined by the pipeline output)
- [ ] Saved/shareable filter presets (URL-encoded filter state)
- [ ] Per-genre and per-country dedicated detail routes (currently in-page drill-downs)
- [ ] Light theme (dark is the only theme today, by design — see Design notes)
- [ ] Optional track-level dataset integration, if one becomes available, to retire the "Track Explorer" proxy

## Design notes

Dark charcoal surfaces (`#0a0b0b` / `#131415`), a single Spotify-green accent (`#1ed760`) reserved for primary actions and the brand series, glass-morphism cards, and a validated 8-colour categorical palette (blue/orange/aqua/amber/magenta/green/violet/red) for multi-series charts — chosen and verified with a CVD (colour-vision-deficiency) separation checker rather than picked by eye. One orchestrated entrance animation on the landing hero (real artists, tallest in the middle); everywhere else, motion is reserved for things that answer a user's action (opening a drawer, a tooltip, a count-up on real KPI numbers), not decorative page-load choreography. Every interactive control has a visible focus ring and respects `prefers-reduced-motion`.

**Data-limitation indicator.** Track Explorer, Global Trends, and Listening Patterns each describe something the dataset can only partly answer. Instead of a page-length warning banner, this is a small pill ("⚠ Data limitation") whose icon gives a gentle, occasional wiggle to draw the eye without nagging; clicking it opens a floating note (fade + scale, Framer Motion) with the full explanation, and closes on an outside click or <kbd>Esc</kbd>.

---

<p align="center"><sub>Built as an enhancement of an existing pandas/NumPy/Matplotlib analysis project. Dataset and original analysis preserved; everything else is new.</sub></p>
