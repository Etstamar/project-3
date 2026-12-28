import { Router } from 'express'
import { downloadLikesCsv, getLikesReport } from '../controllers/reportsController.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/likes', requireAuth, requireAdmin, getLikesReport)
router.get('/likes.csv', requireAuth, requireAdmin, downloadLikesCsv)

export default router
