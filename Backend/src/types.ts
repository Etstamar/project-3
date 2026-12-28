export type UserRole = 'user' | 'admin'

export interface AuthUser {
  userId: number
  firstName: string
  lastName: string
  email: string
  role: UserRole
}

export interface UserRow {
  userId: number
  firstName: string
  lastName: string
  email: string
  password: string
  role: UserRole
}

export interface VacationRow {
  vacationId: number
  destination: string
  description: string
  startDate: string | Date
  endDate: string | Date
  price: number | string
  imageFileName: string
  likesCount?: number | string
  isLiked?: number | string | boolean
}
