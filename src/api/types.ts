export type SessionUser = {
  id: number
  email: string | null
  phone: string | null
  schoolId: number | null
  roles: string[]
  permissions: string[]
}

export type LoginResponse = {
  token: string
  user: SessionUser
}

export type School = {
  id: number
  name: string
  code: string
  level: 'SCHOOL' | 'COLLEGE' | 'BOTH'
  status: string
  timeZone: string
}
