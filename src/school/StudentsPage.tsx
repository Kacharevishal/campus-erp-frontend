import { Alert, Stack } from '@mui/material'
import { useEffect, useState } from 'react'
import { phase1, type StudentRow } from '../api/phase1'
import { toErrorMessage } from '../shared/errorMessage'
import { PageLayout } from '../shared/ui'

export default function StudentsPage() {
  const [rows, setRows] = useState<StudentRow[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    phase1.students()
      .then(setRows)
      .catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load students')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PageLayout title="Students">
      {error && <Alert severity="error">{error}</Alert>}
      {loading ? 'Loading students…' : null}
      <Stack spacing={1}>
        {!loading && rows.length === 0 ? 'No students yet.' : null}
        {rows.map((row) => (
          <span key={row.id}>{row.admissionNo} · {row.name} · {row.sectionName ?? 'No section'} · {row.status}</span>
        ))}
      </Stack>
    </PageLayout>
  )
}
