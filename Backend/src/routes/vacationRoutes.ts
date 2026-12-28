import { Router } from 'express'
import {
  createVacation,
  deleteVacation,
  getVacation,
  getVacations,
  likeVacation,
  unlikeVacation,
  updateVacation,
} from '../controllers/vacationsController.js'
import { requireAdmin, requireAuth, requireRegularUser } from '../middleware/auth.js'
import { uploadVacationImage } from '../middleware/upload.js'

const router = Router()

router.get('/', requireAuth, getVacations)
router.get('/:vacationId', requireAuth, getVacation)
router.post('/', requireAuth, requireAdmin, uploadVacationImage, createVacation)
router.put('/:vacationId', requireAuth, requireAdmin, uploadVacationImage, updateVacation)
router.delete('/:vacationId', requireAuth, requireAdmin, deleteVacation)
router.post('/:vacationId/likes', requireAuth, requireRegularUser, likeVacation)
router.delete('/:vacationId/likes', requireAuth, requireRegularUser, unlikeVacation)

export default router
