import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteVacation, getVacations } from '../api'
import VacationCard from '../components/VacationCard'
import type { Vacation } from '../types'

const PAGE_SIZE = 9

export default function AdminVacationsPage() {
  const [vacations, setVacations] = useState<Vacation[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getVacations()
      .then(setVacations)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load vacations.'))
      .finally(() => setLoading(false))
  }, [])

  const totalPages = Math.max(1, Math.ceil(vacations.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visible = useMemo(
    () => vacations.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [vacations, currentPage]
  )

  async function handleDelete(vacation: Vacation) {
    const confirmed = window.confirm(`Delete the vacation to ${vacation.destination}?`)
    if (!confirmed) {
      return
    }

    try {
      await deleteVacation(vacation.vacationId)
      setVacations((current) => current.filter((item) => item.vacationId !== vacation.vacationId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete vacation.')
    }
  }

  return (
    <section className="vacations-page">
      <div className="page-heading">
        <div>
          <p className="kicker">Admin</p>
          <h1>Manage vacations</h1>
        </div>
        <Link to="/admin/new" className="button-link">
          Add vacation
        </Link>
      </div>

      {loading && <p className="page-status">Loading vacations...</p>}
      {error && <p className="form-error">{error}</p>}

      <div className="vacation-grid">
        {visible.map((vacation) => (
          <VacationCard key={vacation.vacationId} vacation={vacation} mode="admin" onDelete={handleDelete} />
        ))}
      </div>

      {vacations.length > PAGE_SIZE && (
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
