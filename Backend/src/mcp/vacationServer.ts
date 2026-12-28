import { McpServer } from '@modelcontextprotocol/server'
import type { RowDataPacket } from 'mysql2'
import * as z from 'zod/v4'
import { pool } from '../db.js'
import { todayLocal } from '../utils/dates.js'

const EUROPE_COUNTRIES = [
  'Italy',
  'France',
  'Greece',
  'England',
  'United Kingdom',
  'Spain',
  'Portugal',
  'Netherlands',
  'Czech Republic',
  'Iceland',
  'Germany',
  'Austria',
  'Switzerland',
  'Belgium',
  'Ireland',
  'Croatia',
  'Poland',
  'Hungary',
  'Sweden',
  'Norway',
  'Denmark',
  'Finland',
]

function textResult(value: unknown) {
  return {
    content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }],
  }
}

export function createVacationMcpServer(): McpServer {
  const server = new McpServer({ name: 'vacations-db', version: '1.0.0' })

  server.registerTool(
    'count_active_vacations',
    {
      description: 'Count vacations that have already started and have not ended yet.',
    },
    async () => {
      const today = todayLocal()
      const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT COUNT(*) AS count FROM vacations WHERE startDate <= ? AND endDate >= ?',
        [today, today]
      )
      return textResult({ activeVacations: Number(rows[0]?.count ?? 0), today })
    }
  )

  server.registerTool(
    'average_vacation_price',
    {
      description: 'Return the average price of all vacations in the database.',
    },
    async () => {
      const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT AVG(price) AS averagePrice, COUNT(*) AS vacationCount FROM vacations'
      )
      return textResult({
        averagePrice: Number(rows[0]?.averagePrice ?? 0),
        vacationCount: Number(rows[0]?.vacationCount ?? 0),
      })
    }
  )

  server.registerTool(
    'list_future_vacations',
    {
      description: 'List vacations that have not started yet, optionally filtered by country or destination text.',
      inputSchema: z.object({
        country: z.string().optional().describe('Country or destination substring, for example France or Europe'),
      }),
    },
    async ({ country }) => {
      const today = todayLocal()
      const params: string[] = [today]
      let sql = `SELECT vacationId, destination, description, startDate, endDate, price
                 FROM vacations
                 WHERE startDate > ?`
      if (country?.trim()) {
        sql += ' AND destination LIKE ?'
        params.push(`%${country.trim()}%`)
      }
      sql += ' ORDER BY startDate ASC'
      const [rows] = await pool.query<RowDataPacket[]>(sql, params)
      return textResult(rows)
    }
  )

  server.registerTool(
    'list_future_european_vacations',
    {
      description: 'List future vacations whose destination is in a European country.',
    },
    async () => {
      const today = todayLocal()
      const likeClauses = EUROPE_COUNTRIES.map(() => 'destination LIKE ?').join(' OR ')
      const params = [today, ...EUROPE_COUNTRIES.map((country) => `%${country}%`)]
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT vacationId, destination, description, startDate, endDate, price
         FROM vacations
         WHERE startDate > ? AND (${likeClauses})
         ORDER BY startDate ASC`,
        params
      )
      return textResult(rows)
    }
  )

  server.registerTool(
    'list_vacations',
    {
      description: 'List all vacations with destination, dates, price, and like counts.',
    },
    async () => {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT v.vacationId, v.destination, v.startDate, v.endDate, v.price, COUNT(l.userId) AS likesCount
         FROM vacations v
         LEFT JOIN likes l ON l.vacationId = v.vacationId
         GROUP BY v.vacationId
         ORDER BY v.startDate ASC`
      )
      return textResult(rows)
    }
  )

  server.registerTool(
    'vacation_likes_report',
    {
      description: 'Return each vacation destination and how many likes it received.',
    },
    async () => {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT v.destination, COUNT(l.userId) AS likesCount
         FROM vacations v
         LEFT JOIN likes l ON l.vacationId = v.vacationId
         GROUP BY v.vacationId, v.destination
         ORDER BY likesCount DESC, v.destination ASC`
      )
      return textResult(rows)
    }
  )

  server.registerTool(
    'count_users',
    {
      description: 'Count registered users, optionally filtered by role user or admin.',
      inputSchema: z.object({
        role: z.enum(['user', 'admin']).optional().describe('Optional role filter'),
      }),
    },
    async ({ role }) => {
      if (role) {
        const [rows] = await pool.query<RowDataPacket[]>(
          'SELECT COUNT(*) AS count FROM users WHERE role = ?',
          [role]
        )
        return textResult({ role, count: Number(rows[0]?.count ?? 0) })
      }

      const [rows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS count FROM users')
      return textResult({ count: Number(rows[0]?.count ?? 0) })
    }
  )

  return server
}
