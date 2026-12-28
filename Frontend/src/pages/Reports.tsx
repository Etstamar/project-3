import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { downloadLikesCsv, getLikesReport } from '../api'
import type { LikesReportRow } from '../types'

export default function ReportsPage() {
  const [rows, setRows] = useState<LikesReportRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getLikesReport()
      .then(setRows)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load report.'))
      .finally(() => setLoading(false))
  }, [])

  async function handleDownload() {
    try {
      await downloadLikesCsv()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download CSV.')
    }
  }

  return (
    <section className="reports-page">
      <div className="page-heading">
        <div>
          <p className="kicker">Admin</p>
          <h1>Likes report</h1>
        </div>
        <button type="button" onClick={handleDownload}>
          Download CSV
        </button>
      </div>

      {loading && <p className="page-status">Loading report...</p>}
      {error && <p className="form-error">{error}</p>}

      {!loading && rows.length > 0 && (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={420}>
            <BarChart data={rows} margin={{ top: 16, right: 16, left: 8, bottom: 80 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="destination" angle={-35} textAnchor="end" interval={0} height={90} />
              <YAxis allowDecimals={false} label={{ value: 'Likes', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Bar dataKey="likesCount" fill="#4f6356" name="Likes" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
