import type { School } from './types'
import { apiFetch, handleOk } from './http'

export function listSchools() {
  return apiFetch<School[]>('/schools').then(handleOk)
}

export function createSchool(input: { name: string; code: string; level: School['level'] }) {
  return apiFetch<School>('/schools', {
    method: 'POST',
    body: JSON.stringify(input),
  }).then(handleOk)
}
