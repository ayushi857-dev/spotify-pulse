import { useData } from '../../context/DataContext'
import { Button, EmptyState } from './primitives'

export function NoRows() {
  const { resetFilters } = useData()
  return <EmptyState action={<Button variant="primary" onClick={resetFilters}>Reset filters</Button>} />
}
