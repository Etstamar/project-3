import { useState, type FormEvent } from 'react'
import { getAiRecommendation } from '../api'

export default function AiRecommendationPage() {
  const [destination, setDestination] = useState('')
  const [recommendation, setRecommendation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!destination.trim()) {
      setError('Please enter a destination.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const result = await getAiRecommendation(destination.trim())
      setRecommendation(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get a recommendation.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="ai-page">
      <p className="kicker">AI</p>
      <h1>Trip recommendation</h1>
      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Destination
          <input
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Lisbon, Portugal"
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Asking AI...' : 'Get recommendation'}
        </button>
      </form>
      {error && <p className="form-error">{error}</p>}
      {recommendation && <article className="result-card">{recommendation}</article>}
    </section>
  )
}
