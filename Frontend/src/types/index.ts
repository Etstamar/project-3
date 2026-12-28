export type UserRole = 'user' | 'admin'

export interface User {
  userId: number
  firstName: string
  lastName: string
  email: string
  role: UserRole
}

export interface AuthResponse {
  token: string
  user: User
}

export interface Vacation {
  vacationId: number
  destination: string
  description: string
  startDate: string
  endDate: string
  price: number
  imageFileName: string
  likesCount: number
  isLiked: boolean
}

export interface LikesReportRow {
  destination: string
  likesCount: number
}

export type VacationFilter = 'all' | 'liked' | 'active' | 'upcoming'
