import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'

export default function NotFound() {
  return (
    <div role="status" className="grid place-items-center py-24 text-center">
      <SearchX size={36} className="mb-4 text-faint" />
      <h1 className="text-3xl font-extrabold tracking-tight">That page does not exist</h1>
      <p className="mt-2 max-w-md text-muted">The address may be mistyped or the page may have moved. Head back to the overview to keep exploring.</p>
      <Link to="/overview" className="mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-ink hover:bg-[#3ef07a]">Go to overview</Link>
    </div>
  )
}
