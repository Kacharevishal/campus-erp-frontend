import { Alert, MenuItem, Stack } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { createSchoolEmployee } from '../api/employees'
import { createSchool, listSchools } from '../api/schools'
import type { School } from '../api/types'
import { AppButton, AppTextField, PageLayout } from '../shared/ui'
import { toErrorMessage } from '../shared/errorMessage'

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>([])
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [level, setLevel] = useState<School['level']>('SCHOOL')
  const [staffSchoolId, setStaffSchoolId] = useState('')
  const [staffName, setStaffName] = useState('')
  const [staffCode, setStaffCode] = useState('')
  const [staffEmail, setStaffEmail] = useState('')
  const [staffPassword, setStaffPassword] = useState('')
  const [staffRole, setStaffRole] = useState('PRINCIPAL')
  const [staffMessage, setStaffMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listSchools()
      .then(setSchools)
      .catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load schools')))
      .finally(() => setLoading(false))
  }, [])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const created = await createSchool({ name, code, level })
      setSchools((current) => [...current, created].sort((left, right) => left.name.localeCompare(right.name)))
      setName('')
      setCode('')
      setLevel('SCHOOL')
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not create the school'))
    }
  }

  const onAddStaff = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setStaffMessage('')
    try {
      const created = await createSchoolEmployee(Number(staffSchoolId), {
        name: staffName,
        employeeCode: staffCode,
        email: staffEmail,
        password: staffPassword,
        roleCode: staffRole,
      })
      setStaffMessage(`${created.name} can sign in as ${created.email}.`)
      setStaffName('')
      setStaffCode('')
      setStaffEmail('')
      setStaffPassword('')
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not add the employee'))
    }
  }

  return (
    <PageLayout title="Schools">
      <Stack component="form" spacing={2} onSubmit={onSubmit} sx={{ maxWidth: 480, mb: 3 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <AppTextField label="Name" value={name} onChange={(event) => setName(event.target.value)} required />
        <AppTextField label="Code" value={code} onChange={(event) => setCode(event.target.value)} required />
        <AppTextField select label="Level" value={level} onChange={(event) => setLevel(event.target.value as School['level'])}>
          <MenuItem value="SCHOOL">School</MenuItem>
          <MenuItem value="COLLEGE">College</MenuItem>
          <MenuItem value="BOTH">School and college</MenuItem>
        </AppTextField>
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
          Create school
        </AppButton>
      </Stack>
      <Stack spacing={1}>
        {loading ? 'Loading schools…' : null}
        {!loading && schools.length === 0 ? 'No schools yet.' : null}
        {schools.map((school) => (
          <span key={school.id}>
            {school.name} · {school.code} · {school.level}
          </span>
        ))}
      </Stack>
      <Stack component="form" spacing={2} onSubmit={onAddStaff} sx={{ maxWidth: 480, mt: 4 }}>
        <span>Create the principal first. The school administrator then reports to that principal.</span>
        {staffMessage && <Alert severity="success">{staffMessage}</Alert>}
        <AppTextField select label="School" value={staffSchoolId} onChange={(event) => setStaffSchoolId(event.target.value)} required>
          {schools.map((school) => (
            <MenuItem key={school.id} value={String(school.id)}>{school.name}</MenuItem>
          ))}
        </AppTextField>
        <AppTextField select label="Role" value={staffRole} onChange={(event) => setStaffRole(event.target.value)}>
          <MenuItem value="PRINCIPAL">Principal</MenuItem>
          <MenuItem value="SCHOOL_ADMIN">School administrator</MenuItem>
        </AppTextField>
        <AppTextField label="Name" value={staffName} onChange={(event) => setStaffName(event.target.value)} required />
        <AppTextField label="Employee code" value={staffCode} onChange={(event) => setStaffCode(event.target.value)} required />
        <AppTextField label="Email" type="email" value={staffEmail} onChange={(event) => setStaffEmail(event.target.value)} required />
        <AppTextField label="Password" type="password" value={staffPassword} onChange={(event) => setStaffPassword(event.target.value)} required />
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
          Add principal or administrator
        </AppButton>
      </Stack>
    </PageLayout>
  )
}
