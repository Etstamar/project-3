import 'dotenv/config'

import cors from 'cors'
import express from 'express'
import { createMcpHandler } from '@modelcontextprotocol/server'
import { toNodeHandler } from '@modelcontextprotocol/node'
import { uploadsDir } from './middleware/upload.js'
import { createVacationMcpServer } from './mcp/vacationServer.js'
import authRoutes from './routes/authRoutes.js'
import vacationRoutes from './routes/vacationRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import aiRoutes from './routes/aiRoutes.js'

const app = express()
const port = Number(process.env.PORT || 3000)

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(uploadsDir))

const mcpHandler = createMcpHandler(() => createVacationMcpServer())
const mcpNodeHandler = toNodeHandler(mcpHandler)
app.all('/mcp', (req, res) => {
  void mcpNodeHandler(req, res, req.body)
})

app.use('/auth', authRoutes)
app.use('/vacations', vacationRoutes)
app.use('/reports', reportRoutes)
app.use('/ai', aiRoutes)

app.get('/', (_req, res) => {
  res.json({ message: 'Vacations API is running.' })
})

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : 'Unexpected server error.'
  res.status(400).json({ error: message })
})

app.listen(port, '0.0.0.0', () => {
  console.log(`Server is running on port ${port}`)
})
