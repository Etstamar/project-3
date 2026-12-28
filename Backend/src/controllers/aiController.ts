import type { Response } from 'express'
import type { AuthRequest } from '../middleware/auth.js'
import { createChatCompletion } from '../utils/openai.js'
import { isNonEmpty } from '../utils/validation.js'

export async function recommendTrip(req: AuthRequest, res: Response): Promise<void> {
  try {
    const destination = String(req.body.destination ?? '').trim()
    if (!isNonEmpty(destination)) {
      res.status(400).json({ error: 'Please enter a trip destination.' })
      return
    }

    const message = await createChatCompletion([
      {
        role: 'system',
        content:
          'You are a travel advisor. Give a concise vacation recommendation for the destination: best time to visit, 4-6 highlights, food to try, and a short practical tip. Write in clear paragraphs.',
      },
      {
        role: 'user',
        content: `Recommend a vacation in: ${destination}`,
      },
    ])

    res.json({
      destination,
      recommendation: message.content?.trim() || 'No recommendation was returned.',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get AI recommendation.'
    res.status(500).json({ error: message })
  }
}
