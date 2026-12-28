import fs from 'node:fs/promises'
import path from 'node:path'
import type { Response } from 'express'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../db.js'
import { uploadsDir } from '../middleware/upload.js'
import type { AuthRequest } from '../middleware/auth.js'
import { isValidDate, todayLocal } from '../utils/dates.js'
import { isNonEmpty } from '../utils/validation.js'
import { getVacationById, listVacations, vacationExists } from '../utils/vacations.js'

interface VacationPayload {
  destination: string
  description: string
  startDate: string
  endDate: string
  price: number
}

function parseVacationPayload(body: Record<string, unknown>): VacationPayload | string {
  const destination = String(body.destination ?? '').trim()
  const description = String(body.description ?? '').trim()
  const startDate = String(body.startDate ?? '').trim()
  const endDate = String(body.endDate ?? '').trim()
  const price = Number(body.price)

  if (
    !isNonEmpty(destination) ||
    !isNonEmpty(description) ||
    !isNonEmpty(startDate) ||
    !isNonEmpty(endDate) ||
    body.price === undefined ||
    body.price === ''
  ) {
    return 'All fields are required.'
  }

  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    return 'Start and end dates must be valid dates.'
  }

  if (Number.isNaN(price)) {
    return 'Price must be a number.'
  }

  if (price < 0 || price > 10000) {
    return 'Price must be between 0 and 10,000.'
  }

  if (endDate < startDate) {
    return 'End date cannot be earlier than start date.'
  }

  return { destination, description, startDate, endDate, price }
}

async function removeImage(fileName: string): Promise<void> {
  try {
    await fs.unlink(path.join(uploadsDir, fileName))
  } catch {
    // Image may already be missing.
  }
}

export async function getVacations(req: AuthRequest, res: Response): Promise<void> {
  try {
    const vacations = await listVacations(req.user?.userId)
    res.json(vacations)
  } catch {
    res.status(500).json({ error: 'Failed to load vacations.' })
  }
}

export async function getVacation(req: AuthRequest, res: Response): Promise<void> {
  try {
    const vacationId = Number(req.params.vacationId)
    if (!Number.isInteger(vacationId)) {
      res.status(400).json({ error: 'Invalid vacation id.' })
      return
    }

    const vacation = await getVacationById(vacationId, req.user?.userId)
    if (!vacation) {
      res.status(404).json({ error: 'Vacation not found.' })
      return
    }

    res.json(vacation)
  } catch {
    res.status(500).json({ error: 'Failed to load vacation.' })
  }
}

export async function createVacation(req: AuthRequest, res: Response): Promise<void> {
  try {
    const parsed = parseVacationPayload(req.body as Record<string, unknown>)
    if (typeof parsed === 'string') {
      if (req.file) await removeImage(req.file.filename)
      res.status(400).json({ error: parsed })
      return
    }

    if (parsed.startDate < todayLocal()) {
      if (req.file) await removeImage(req.file.filename)
      res.status(400).json({ error: 'Past dates are not allowed when adding a vacation.' })
      return
    }

    if (!req.file) {
      res.status(400).json({ error: 'Vacation image is required.' })
      return
    }

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO vacations (destination, description, startDate, endDate, price, imageFileName)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        parsed.destination,
        parsed.description,
        parsed.startDate,
        parsed.endDate,
        parsed.price,
        req.file.filename,
      ]
    )

    const vacation = await getVacationById(result.insertId, req.user?.userId)
    res.status(201).json(vacation)
  } catch {
    if (req.file) await removeImage(req.file.filename)
    res.status(500).json({ error: 'Failed to create vacation.' })
  }
}

export async function updateVacation(req: AuthRequest, res: Response): Promise<void> {
  try {
    const vacationId = Number(req.params.vacationId)
    if (!Number.isInteger(vacationId)) {
      if (req.file) await removeImage(req.file.filename)
      res.status(400).json({ error: 'Invalid vacation id.' })
      return
    }

    const parsed = parseVacationPayload(req.body as Record<string, unknown>)
    if (typeof parsed === 'string') {
      if (req.file) await removeImage(req.file.filename)
      res.status(400).json({ error: parsed })
      return
    }

    const [existingRows] = await pool.query<RowDataPacket[]>(
      'SELECT imageFileName FROM vacations WHERE vacationId = ?',
      [vacationId]
    )
    const existing = existingRows[0] as { imageFileName: string } | undefined
    if (!existing) {
      if (req.file) await removeImage(req.file.filename)
      res.status(404).json({ error: 'Vacation not found.' })
      return
    }

    const imageFileName = req.file?.filename ?? existing.imageFileName

    await pool.query(
      `UPDATE vacations
       SET destination = ?, description = ?, startDate = ?, endDate = ?, price = ?, imageFileName = ?
       WHERE vacationId = ?`,
      [
        parsed.destination,
        parsed.description,
        parsed.startDate,
        parsed.endDate,
        parsed.price,
        imageFileName,
        vacationId,
      ]
    )

    if (req.file && existing.imageFileName !== req.file.filename) {
      await removeImage(existing.imageFileName)
    }

    const vacation = await getVacationById(vacationId, req.user?.userId)
    res.json(vacation)
  } catch {
    if (req.file) await removeImage(req.file.filename)
    res.status(500).json({ error: 'Failed to update vacation.' })
  }
}

export async function deleteVacation(req: AuthRequest, res: Response): Promise<void> {
  try {
    const vacationId = Number(req.params.vacationId)
    if (!Number.isInteger(vacationId)) {
      res.status(400).json({ error: 'Invalid vacation id.' })
      return
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT imageFileName FROM vacations WHERE vacationId = ?',
      [vacationId]
    )
    const existing = rows[0] as { imageFileName: string } | undefined
    if (!existing) {
      res.status(404).json({ error: 'Vacation not found.' })
      return
    }

    await pool.query('DELETE FROM vacations WHERE vacationId = ?', [vacationId])
    await removeImage(existing.imageFileName)
    res.json({ message: 'Vacation deleted.' })
  } catch {
    res.status(500).json({ error: 'Failed to delete vacation.' })
  }
}

export async function likeVacation(req: AuthRequest, res: Response): Promise<void> {
  try {
    const vacationId = Number(req.params.vacationId)
    const userId = req.user?.userId
    if (!userId || !Number.isInteger(vacationId)) {
      res.status(400).json({ error: 'Invalid like request.' })
      return
    }

    if (!(await vacationExists(vacationId))) {
      res.status(404).json({ error: 'Vacation not found.' })
      return
    }

    await pool.query(
      'INSERT IGNORE INTO likes (userId, vacationId) VALUES (?, ?)',
      [userId, vacationId]
    )

    const vacation = await getVacationById(vacationId, userId)
    res.json(vacation)
  } catch {
    res.status(500).json({ error: 'Failed to like vacation.' })
  }
}

export async function unlikeVacation(req: AuthRequest, res: Response): Promise<void> {
  try {
    const vacationId = Number(req.params.vacationId)
    const userId = req.user?.userId
    if (!userId || !Number.isInteger(vacationId)) {
      res.status(400).json({ error: 'Invalid unlike request.' })
      return
    }

    if (!(await vacationExists(vacationId))) {
      res.status(404).json({ error: 'Vacation not found.' })
      return
    }

    await pool.query('DELETE FROM likes WHERE userId = ? AND vacationId = ?', [userId, vacationId])
    const vacation = await getVacationById(vacationId, userId)
    res.json(vacation)
  } catch {
    res.status(500).json({ error: 'Failed to unlike vacation.' })
  }
}
