import type { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../db.js'
import { signToken, type AuthRequest } from '../middleware/auth.js'
import type { AuthUser, UserRow } from '../types.js'
import { isNonEmpty, isValidEmail } from '../utils/validation.js'

function publicUser(user: UserRow): AuthUser {
  return {
    userId: user.userId,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  }
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const firstName = String(req.body.firstName ?? '').trim()
    const lastName = String(req.body.lastName ?? '').trim()
    const email = String(req.body.email ?? '').trim().toLowerCase()
    const password = String(req.body.password ?? '')

    if (!isNonEmpty(firstName) || !isNonEmpty(lastName) || !isNonEmpty(email) || !password) {
      res.status(400).json({ error: 'All fields are required.' })
      return
    }

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' })
      return
    }

    if (password.length < 4) {
      res.status(400).json({ error: 'Password must contain at least 4 characters.' })
      return
    }

    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT userId FROM users WHERE email = ?',
      [email]
    )

    if (existing.length > 0) {
      res.status(409).json({ error: 'This email is already registered.' })
      return
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO users (firstName, lastName, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [firstName, lastName, email, passwordHash, 'user']
    )

    const user: AuthUser = {
      userId: result.insertId,
      firstName,
      lastName,
      email,
      role: 'user',
    }

    res.status(201).json({ token: signToken(user), user })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({ error: 'Failed to register.' })
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const email = String(req.body.email ?? '').trim().toLowerCase()
    const password = String(req.body.password ?? '')

    if (!isNonEmpty(email) || !password) {
      res.status(400).json({ error: 'All fields are required.' })
      return
    }

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' })
      return
    }

    if (password.length < 4) {
      res.status(400).json({ error: 'Password must contain at least 4 characters.' })
      return
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT userId, firstName, lastName, email, password, role FROM users WHERE email = ?',
      [email]
    )

    const user = rows[0] as UserRow | undefined
    if (!user) {
      res.status(401).json({ error: 'Incorrect email or password.' })
      return
    }

    const matches = await bcrypt.compare(password, user.password)
    if (!matches) {
      res.status(401).json({ error: 'Incorrect email or password.' })
      return
    }

    const safeUser = publicUser(user)
    res.json({ token: signToken(safeUser), user: safeUser })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Failed to login.' })
  }
}

export function me(req: AuthRequest, res: Response): void {
  res.json({ user: req.user })
}
