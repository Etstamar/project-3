import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import multer from 'multer'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
export const uploadsDir = path.resolve(currentDir, '../../uploads')

fs.mkdirSync(uploadsDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`
    cb(null, safeName)
  },
})

export const uploadVacationImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
    const extension = path.extname(file.originalname).toLowerCase()
    if (!allowed.includes(extension)) {
      cb(new Error('Only image files are allowed.'))
      return
    }
    cb(null, true)
  },
}).single('image')
