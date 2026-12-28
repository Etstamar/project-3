import { useEffect, useMemo, useState } from 'react'
import { getVacations, likeVacation, unlikeVacation } from '../api'
import VacationCard from '../components/VacationCard'
import type { Vacation, VacationFilter } from '../types'
import { filterVacations } from '../utils'

const PAGE_SIZE = 9

export default function VacationsPage() {
  const [vacations, setVacations] = useState<Vacation[]>([])
  const [filter, setFilter] = useState<VacationFilter>('all')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getVacations()
      .then(setVacations)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load vacations.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => filterVacations(vacations, filter), [vacations, filter])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function changeFilter(next: VacationFilter) {
    setFilter(next)
    setPage(1)
  }

  async function handleLike(vacation: Vacation) {
    try {
      const updated = vacation.isLiked
        ? await unlikeVacation(vacation.vacationId)
        : await likeVacation(vacation.vacationId)
      setVacations((current) =>
        current.map((item) => (item.vacationId === updated.vacationId ? updated : item))
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update like.')
    }
  }

  return (
    <section className="vacations-page">
      <div className="page-heading">
        <div>
          <p className="kicker">Explore</p>
          <h1>Vacations</h1>
        </div>
        <div className="filter-row">
          <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => changeFilter('all')}>
            All
          </button>
          <button type="button" className={filter === 'liked' ? 'active' : ''} onClick={() => changeFilter('liked')}>
            Liked
          </button>
          <button type="button" className={filter === 'active' ? 'active' : ''} onClick={() => changeFilter('active')}>
            Active
          </button>
          <button
            type="button"
            className={filter === 'upcoming' ? 'active' : ''}
            onClick={() => changeFilter('upcoming')}
          >
            Not started
          </button>
        </div>
      </div>

      {loading && <p className="page-status">Loading vacations...</p>}
      {error && <p className="form-error">{error}</p>}
      {!loading && visible.length === 0 && <p className="page-status">No vacations match this filter.</p>}

      <div className="vacation-grid">
        {visible.map((vacation) => (
          <VacationCard key={vacation.vacationId} vacation={vacation} mode="user" onLike={handleLike} />
        ))}
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="pagination">
          <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  )
}
