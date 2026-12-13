import { Alert, MenuItem, Stack } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { createEmployee, listEmployees, type Employee } from '../api/employees'
import { AppButton, AppTextField, PageLayout } from '../shared/ui'
import { toErrorMessage } from '../shared/errorMessage'

const ROLES = ['TEACHER', 'VICE_PRINCIPAL', 'CLASS_TEACHER', 'ADMISSION_OFFICER', 'ACCOUNTANT', 'FEE_OFFICER']

export default function StaffPage() {
  const [staff, setStaff] = useState<Employee[]>([])
  const [name, setName] = useState('')
  const [employeeCode, setEmployeeCode] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [roleCode, setRoleCode] = useState('TEACHER')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    listEmployees()
      .then((page) => setStaff(page.items))
      .catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load staff')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await createEmployee({ name, employeeCode, email, password, roleCode })
      setName('')
      setEmployeeCode('')
      setEmail('')
      setPassword('')
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not add the employee'))
    }
  }

  return (
    <PageLayout title="Staff">
      <Stack component="form" spacing={2} onSubmit={onSubmit} sx={{ maxWidth: 480, mb: 3 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <AppTextField label="Name" value={name} onChange={(event) => setName(event.target.value)} required />
        <AppTextField label="Employee code" value={employeeCode} onChange={(event) => setEmployeeCode(event.target.value)} required />
        <AppTextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <AppTextField label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        <AppTextField select label="Role" value={roleCode} onChange={(event) => setRoleCode(event.target.value)}>
          {ROLES.map((role) => (
            <MenuItem key={role} value={role}>
              {role.replace(/_/g, ' ')}
            </MenuItem>
          ))}
        </AppTextField>
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
          Add staff
        </AppButton>
      </Stack>
      <Stack spacing={1}>
        {loading ? 'Loading staff…' : null}
        {!loading && staff.length === 0 ? 'No staff yet. The principal is created from Schools.' : null}
        {staff.map((person) => (
          <span key={person.id}>
            {person.name} · {person.employeeCode} · {person.roleCode}
            {person.reportsToEmployeeId == null ? ' · no manager' : ` · reports to ${person.reportsToEmployeeId}`}
          </span>
        ))}
      </Stack>
    </PageLayout>
  )
}
