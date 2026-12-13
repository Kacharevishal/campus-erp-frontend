import { apiFetch, buildPageParams, handleOk } from './http'

export type Employee = {
  id: number
  name: string
  employeeCode: string
  phone: string | null
  email: string | null
  roleCode: string
  reportsToEmployeeId: number | null
  engagement: string
}

export type EmployeeInput = {
  name: string
  employeeCode: string
  email: string
  password: string
  roleCode: string
  phone?: string
  reportsToEmployeeId?: number | null
}

export type EmployeePage = {
  items: Employee[]
  total: number
}

export function listEmployees() {
  return apiFetch<EmployeePage>(`/employees${buildPageParams(0, 100)}`).then(handleOk)
}

export function createEmployee(input: EmployeeInput) {
  return apiFetch<Employee>('/employees', {
    method: 'POST',
    body: JSON.stringify(input),
  }).then(handleOk)
}

export function createSchoolEmployee(schoolId: number, input: EmployeeInput) {
  return apiFetch<Employee>(`/schools/${schoolId}/employees`, {
    method: 'POST',
    body: JSON.stringify(input),
  }).then(handleOk)
}
