import type { AuthResponse, LikesReportRow, User, Vacation } from './types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export function imageUrl(fileName: string): string {
  return `${BASE_URL}/uploads/${fileName}`
}

function getToken(): string | null {
  return localStorage.getItem('token')
}

async function parseResponse<T>(response: Response, fallbackError: string): Promise<T> {
  if (!response.ok) {
    let message = fallbackError
    try {
      const data = await response.json()
      if (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string') {
        message = data.error
      }
    } catch {
      // Keep the fallback message.
    }
    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return response.json() as Promise<T>
  }

  return undefined as T
}

function authHeaders(extra?: HeadersInit): HeadersInit {
  const token = getToken()
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }
}

export async function registerUser(payload: {
  firstName: string
  lastName: string
  email: string
  password: string
}): Promise<AuthResponse> {
  return parseResponse<AuthResponse>(
    await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
    'Failed to register.'
  )
}

export async function loginUser(payload: { email: string; password: string }): Promise<AuthResponse> {
  return parseResponse<AuthResponse>(
    await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
    'Failed to login.'
  )
}

export async function getCurrentUser(): Promise<User> {
  const data = await parseResponse<{ user: User }>(
    await fetch(`${BASE_URL}/auth/me`, { headers: authHeaders() }),
    'Failed to load the current user.'
  )
  return data.user
}

export async function getVacations(): Promise<Vacation[]> {
  const data = await parseResponse<Vacation[]>(
    await fetch(`${BASE_URL}/vacations`, { headers: authHeaders() }),
    'Failed to load vacations.'
  )
  return Array.isArray(data) ? data : []
}

export async function getVacation(vacationId: number): Promise<Vacation> {
  return parseResponse<Vacation>(
    await fetch(`${BASE_URL}/vacations/${vacationId}`, { headers: authHeaders() }),
    'Failed to load vacation.'
  )
}

export async function likeVacation(vacationId: number): Promise<Vacation> {
  return parseResponse<Vacation>(
    await fetch(`${BASE_URL}/vacations/${vacationId}/likes`, {
      method: 'POST',
      headers: authHeaders(),
    }),
    'Failed to like vacation.'
  )
}

export async function unlikeVacation(vacationId: number): Promise<Vacation> {
  return parseResponse<Vacation>(
    await fetch(`${BASE_URL}/vacations/${vacationId}/likes`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
    'Failed to unlike vacation.'
  )
}

export async function createVacation(formData: FormData): Promise<Vacation> {
  return parseResponse<Vacation>(
    await fetch(`${BASE_URL}/vacations`, {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    }),
    'Failed to create vacation.'
  )
}

export async function updateVacation(vacationId: number, formData: FormData): Promise<Vacation> {
  return parseResponse<Vacation>(
    await fetch(`${BASE_URL}/vacations/${vacationId}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: formData,
    }),
    'Failed to update vacation.'
  )
}

export async function deleteVacation(vacationId: number): Promise<void> {
  await parseResponse(
    await fetch(`${BASE_URL}/vacations/${vacationId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
    'Failed to delete vacation.'
  )
}

export async function getLikesReport(): Promise<LikesReportRow[]> {
  const data = await parseResponse<LikesReportRow[]>(
    await fetch(`${BASE_URL}/reports/likes`, { headers: authHeaders() }),
    'Failed to load the likes report.'
  )
  return Array.isArray(data) ? data : []
}

export async function downloadLikesCsv(): Promise<void> {
  const response = await fetch(`${BASE_URL}/reports/likes.csv`, { headers: authHeaders() })
  if (!response.ok) {
    throw new Error('Failed to download the CSV report.')
  }

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'vacations-likes.csv'
  link.click()
  URL.revokeObjectURL(url)
}

export async function getAiRecommendation(destination: string): Promise<string> {
  const data = await parseResponse<{ recommendation: string }>(
    await fetch(`${BASE_URL}/ai/recommend`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ destination }),
    }),
    'Failed to get an AI recommendation.'
  )
  return data.recommendation
}

export async function askMcp(question: string): Promise<string> {
  const data = await parseResponse<{ answer: string }>(
    await fetch(`${BASE_URL}/ai/mcp`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ question }),
    }),
    'Failed to query the database.'
  )
  return data.answer
}
