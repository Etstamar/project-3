import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createVacation, getVacation, imageUrl, updateVacation } from '../api'
import { todayLocal } from '../utils'

interface VacationFormProps {
  mode: 'create' | 'edit'
}

export default function VacationFormPage({ mode }: VacationFormProps) {
  const navigate = useNavigate()
  const { vacationId } = useParams()
  const [destination, setDestination] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [price, setPrice] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [existingImage, setExistingImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(mode === 'edit')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (mode !== 'edit' || !vacationId) {
      return
    }

    getVacation(Number(vacationId))
      .then((vacation) => {
        setDestination(vacation.destination)
        setDescription(vacation.description)
        setStartDate(vacation.startDate)
        setEndDate(vacation.endDate)
        setPrice(String(vacation.price))
        setExistingImage(vacation.imageFileName)
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load vacation.'))
      .finally(() => setLoading(false))
  }, [mode, vacationId])

  function validate(): string | null {
    if (!destination.trim() || !description.trim() || !startDate || !endDate || !price) {
      return 'All fields are required.'
    }

    const numericPrice = Number(price)
    if (Number.isNaN(numericPrice) || numericPrice < 0 || numericPrice > 10000) {
      return 'Price must be between 0 and 10,000.'
    }

    if (endDate < startDate) {
      return 'End date cannot be earlier than start date.'
    }

    if (mode === 'create' && startDate < todayLocal()) {
      return 'Past dates are not allowed when adding a vacation.'
    }

    if (mode === 'create' && !image) {
      return 'Vacation image is required.'
    }

    return null
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    const formData = new FormData()
    formData.append('destination', destination.trim())
    formData.append('description', description.trim())
    formData.append('startDate', startDate)
    formData.append('endDate', endDate)
    formData.append('price', price)
    if (image) {
      formData.append('image', image)
    }

    setSubmitting(true)
    setError(null)
    try {
      if (mode === 'create') {
        await createVacation(formData)
      } else if (vacationId) {
        await updateVacation(Number(vacationId), formData)
      }
      navigate('/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save vacation.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className="page-status">Loading vacation...</p>
  }

  return (
    <section className="auth-page">
      <h1>{mode === 'create' ? 'Add vacation' : 'Edit vacation'}</h1>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label>
          Destination
          <input value={destination} onChange={(event) => setDestination(event.target.value)} required />
        </label>
        <label>
          Description
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} required />
        </label>
        <label>
          Start date
          <input
            type="date"
            value={startDate}
            min={mode === 'create' ? todayLocal() : undefined}
            onChange={(event) => setStartDate(event.target.value)}
            required
          />
        </label>
        <label>
          End date
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(event) => setEndDate(event.target.value)}
            required
          />
        </label>
        <label>
          Price
          <input
            type="number"
            min="0"
            max="10000"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
          />
        </label>
        <label>
          Image {mode === 'edit' ? '(optional)' : ''}
          <input type="file" accept="image/*" onChange={(event) => setImage(event.target.files?.[0] ?? null)} />
        </label>
        {existingImage && !image && (
          <img className="preview-image" src={imageUrl(existingImage)} alt="Current vacation" />
        )}
        {error && <p className="form-error">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : mode === 'create' ? 'Add vacation' : 'Save changes'}
        </button>
      </form>
    </section>
  )
}
