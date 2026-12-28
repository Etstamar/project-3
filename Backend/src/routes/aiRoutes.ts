import { Router } from 'express'
import { recommendTrip } from '../controllers/aiController.js'
import { askDatabase } from '../controllers/mcpController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/recommend', requireAuth, recommendTrip)
router.post('/mcp', requireAuth, askDatabase)

export default router
