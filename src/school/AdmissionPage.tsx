import { Alert, Stack } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { phase1 } from '../api/phase1'
import { useAuth } from '../auth/AuthContext'
import { toErrorMessage } from '../shared/errorMessage'
import { AppButton, AppTextField, PageLayout } from '../shared/ui'

export default function AdmissionPage() {
  const { hasPermission } = useAuth()
  const [rows, setRows] = useState<{ id: number; applicantName: string; status: string }[]>([])
  const [name, setName] = useState('')
  const [yearId, setYearId] = useState('')
  const [sectionId, setSectionId] = useState('')
  const [applicationId, setApplicationId] = useState('')
  const [admissionNo, setAdmissionNo] = useState('')
  const [studentEmail, setStudentEmail] = useState('')
  const [studentPassword, setStudentPassword] = useState('')
  const [parentName, setParentName] = useState('')
  const [parentEmail, setParentEmail] = useState('')
  const [parentPassword, setParentPassword] = useState('')
  const [error, setError] = useState('')

  const load = () => {
    if (!hasPermission('admissions.read')) return
    phase1.applications().then(setRows).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load applications')))
  }

  useEffect(() => { load() }, [])

  const create = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const enquiry = await phase1.createEnquiry({ applicantName: name }) as { id: number }
      await phase1.createApplication({ applicantName: name, academicYearId: Number(yearId), sectionId: Number(sectionId), enquiryId: enquiry.id })
      setName('')
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not create the application'))
    }
  }

  const enroll = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await phase1.enroll(Number(applicationId), {
        admissionNo,
        email: studentEmail,
        password: studentPassword,
        parents: [{ name: parentName, email: parentEmail, password: parentPassword, relation: 'Parent', primary: true }],
      })
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not enroll the student'))
    }
  }

  return (
    <PageLayout title="Admission">
      {error && <Alert severity="error">{error}</Alert>}
      {hasPermission('admissions.write') && (
        <Stack component="form" spacing={2} onSubmit={create} sx={{ maxWidth: 480, mb: 3 }}>
          <AppTextField label="Applicant name" value={name} onChange={(event) => setName(event.target.value)} required />
          <AppTextField label="Academic year id" value={yearId} onChange={(event) => setYearId(event.target.value)} required />
          <AppTextField label="Section id" value={sectionId} onChange={(event) => setSectionId(event.target.value)} required />
          <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add application</AppButton>
        </Stack>
      )}
      <Stack spacing={1} sx={{ mb: 3 }}>
        {rows.map((row) => (
          <Stack key={row.id} direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <span>{row.id}. {row.applicantName} · {row.status}</span>
            {row.status === 'SUBMITTED' && hasPermission('admissions.read') && (
              <AppButton type="button" onClick={() => phase1.acceptApplication(row.id).then(load).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not accept')))}>Accept</AppButton>
            )}
          </Stack>
        ))}
        {rows.length === 0 ? 'No applications yet.' : null}
      </Stack>
      {hasPermission('admissions.enroll') && (
        <Stack component="form" spacing={2} onSubmit={enroll} sx={{ maxWidth: 480 }}>
          <AppTextField label="Accepted application id" value={applicationId} onChange={(event) => setApplicationId(event.target.value)} required />
          <AppTextField label="Admission number" value={admissionNo} onChange={(event) => setAdmissionNo(event.target.value)} required />
          <AppTextField label="Student email" value={studentEmail} onChange={(event) => setStudentEmail(event.target.value)} required />
          <AppTextField label="Student password" type="password" value={studentPassword} onChange={(event) => setStudentPassword(event.target.value)} required />
          <AppTextField label="Parent name" value={parentName} onChange={(event) => setParentName(event.target.value)} required />
          <AppTextField label="Parent email" value={parentEmail} onChange={(event) => setParentEmail(event.target.value)} required />
          <AppTextField label="Parent password" type="password" value={parentPassword} onChange={(event) => setParentPassword(event.target.value)} required />
          <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Enroll</AppButton>
        </Stack>
      )}
    </PageLayout>
  )
}
