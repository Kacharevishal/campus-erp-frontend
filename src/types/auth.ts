export interface UserInfo {
  id: number
  email: string | null
  phone: string | null
  roles: string[]
  schoolId?: number | null
  schoolName?: string | null
  mustChangePassword?: boolean
  permissions?: string[]
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  expiresInSeconds: number
  tokenType: string
  user: UserInfo
}
