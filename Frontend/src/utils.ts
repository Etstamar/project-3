import type { Vacation, VacationFilter } from './types'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim())
}

export function todayLocal(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDate(value: string): string {
  return new Date(`${value}T00:00:00`).toLocaleDateString()
}

export function formatPrice(price: number): string {
  return `$${price.toLocaleString()}`
}

export function filterVacations(vacations: Vacation[], filter: VacationFilter): Vacation[] {
  const today = todayLocal()

  if (filter === 'liked') {
    return vacations.filter((vacation) => vacation.isLiked)
  }

  if (filter === 'active') {
    return vacations.filter((vacation) => vacation.startDate <= today && vacation.endDate >= today)
  }

  if (filter === 'upcoming') {
    return vacations.filter((vacation) => vacation.startDate > today)
  }

  return vacations
}
