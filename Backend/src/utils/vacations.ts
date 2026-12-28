import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../db.js'
import type { VacationRow } from '../types.js'
import { toDateOnly } from './dates.js'

export interface VacationDto {
  vacationId: number
  destination: string
  description: string
  startDate: string
  endDate: string
  price: number
  imageFileName: string
  likesCount: number
  isLiked: boolean
}

export function mapVacation(row: VacationRow): VacationDto {
  return {
    vacationId: Number(row.vacationId),
    destination: row.destination,
    description: row.description,
    startDate: toDateOnly(row.startDate),
    endDate: toDateOnly(row.endDate),
    price: Number(row.price),
    imageFileName: row.imageFileName,
    likesCount: Number(row.likesCount ?? 0),
    isLiked: Boolean(Number(row.isLiked ?? 0)),
  }
}

export async function getVacationById(
  vacationId: number,
  userId?: number
): Promise<VacationDto | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT
        v.vacationId,
        v.destination,
        v.description,
        v.startDate,
        v.endDate,
        v.price,
        v.imageFileName,
        COUNT(l.userId) AS likesCount,
        MAX(CASE WHEN l.userId = ? THEN 1 ELSE 0 END) AS isLiked
     FROM vacations v
     LEFT JOIN likes l ON l.vacationId = v.vacationId
     WHERE v.vacationId = ?
     GROUP BY v.vacationId`,
    [userId ?? 0, vacationId]
  )

  const row = rows[0] as VacationRow | undefined
  return row ? mapVacation(row) : null
}

export async function listVacations(userId?: number): Promise<VacationDto[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT
        v.vacationId,
        v.destination,
        v.description,
        v.startDate,
        v.endDate,
        v.price,
        v.imageFileName,
        COUNT(l.userId) AS likesCount,
        MAX(CASE WHEN l.userId = ? THEN 1 ELSE 0 END) AS isLiked
     FROM vacations v
     LEFT JOIN likes l ON l.vacationId = v.vacationId
     GROUP BY v.vacationId
     ORDER BY v.startDate ASC, v.vacationId ASC`,
    [userId ?? 0]
  )

  return (rows as VacationRow[]).map(mapVacation)
}

export async function vacationExists(vacationId: number): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT vacationId FROM vacations WHERE vacationId = ?',
    [vacationId]
  )
  return rows.length > 0
}

export type { ResultSetHeader }
