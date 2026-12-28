import { useState, type FormEvent } from 'react'
import { askMcp } from '../api'

export default function McpChatPage() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!question.trim()) {
      setError('Please enter a question.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const result = await askMcp(question.trim())
      setAnswer(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to query the database.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="ai-page">
      <p className="kicker">MCP</p>
      <h1>Ask the vacation database</h1>
      <p>Ask about active vacations, average prices, future trips, likes, or destinations.</p>
      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Question
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="How many active vacations are there right now?"
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Asking MCP...' : 'Ask'}
        </button>
      </form>
      {error && <p className="form-error">{error}</p>}
      {answer && <article className="result-card">{answer}</article>}
    </section>
  )
}
