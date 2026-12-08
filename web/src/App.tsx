import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'

const Landing = lazy(() => import('./pages/Landing'))
const Overview = lazy(() => import('./pages/Overview'))
const TrackExplorer = lazy(() => import('./pages/TrackExplorer'))
const ArtistIntelligence = lazy(() => import('./pages/ArtistIntelligence'))
const GenreInsights = lazy(() => import('./pages/GenreInsights'))
const GlobalTrends = lazy(() => import('./pages/GlobalTrends'))
const ListeningPatterns = lazy(() => import('./pages/ListeningPatterns'))
const Collaboration = lazy(() => import('./pages/Collaboration'))
const DataExplorer = lazy(() => import('./pages/DataExplorer'))
const About = lazy(() => import('./pages/About'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<AppShell />}>
        <Route path="/overview" element={<Overview />} />
        <Route path="/tracks" element={<TrackExplorer />} />
        <Route path="/artists" element={<ArtistIntelligence />} />
        <Route path="/genres" element={<GenreInsights />} />
        <Route path="/global" element={<GlobalTrends />} />
        <Route path="/patterns" element={<ListeningPatterns />} />
        <Route path="/collaboration" element={<Collaboration />} />
        <Route path="/explorer" element={<DataExplorer />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
