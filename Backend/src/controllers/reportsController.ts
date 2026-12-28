import type { Response } from 'express'
import type { RowDataPacket } from 'mysql2'
import { pool } from '../db.js'
import type { AuthRequest } from '../middleware/auth.js'

interface ReportRow {
  destination: string
  likesCount: number | string
}

async function loadLikesReport(): Promise<{ destination: string; likesCount: number }[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT v.destination, COUNT(l.userId) AS likesCount
     FROM vacations v
     LEFT JOIN likes l ON l.vacationId = v.vacationId
     GROUP BY v.vacationId, v.destination
     ORDER BY likesCount DESC, v.destination ASC`
  )

  return (rows as ReportRow[]).map((row) => ({
    destination: row.destination,
    likesCount: Number(row.likesCount),
  }))
}

function csvEscape(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

export async function getLikesReport(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const report = await loadLikesReport()
    res.json(report)
  } catch {
    res.status(500).json({ error: 'Failed to load likes report.' })
  }
}

export async function downloadLikesCsv(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const report = await loadLikesReport()
    const lines = ['Destination,Likes', ...report.map((row) => `${csvEscape(row.destination)},${row.likesCount}`)]
    const csv = `${lines.join('\n')}\n`

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="vacations-likes.csv"')
    res.send(csv)
  } catch {
    res.status(500).json({ error: 'Failed to export CSV.' })
  }
}
