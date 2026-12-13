import { Alert, Stack } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { activateYear, createYear, listYears, type AcademicYear } from '../api/academic'
import { AppButton, AppTextField, PageLayout } from '../shared/ui'
import { toErrorMessage } from '../shared/errorMessage'

export default function YearsPage() {
  const [years, setYears] = useState<AcademicYear[]>([])
  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    listYears()
      .then((page) => setYears(page.items))
      .catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load academic years')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await createYear({ name, startDate, endDate })
      setName('')
      setStartDate('')
      setEndDate('')
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not create the year'))
    }
  }

  const onActivate = async (id: number) => {
    setError('')
    try {
      await activateYear(id)
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not activate the year'))
    }
  }

  return (
    <PageLayout title="Academic years">
      <Stack component="form" spacing={2} onSubmit={onSubmit} sx={{ maxWidth: 480, mb: 3 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <AppTextField label="Name" value={name} onChange={(event) => setName(event.target.value)} required />
        <AppTextField label="Starts" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} required />
        <AppTextField label="Ends" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} required />
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
          Add year
        </AppButton>
      </Stack>
      <Stack spacing={1}>
        {loading ? 'Loading years…' : null}
        {!loading && years.length === 0 ? 'No academic years yet.' : null}
        {years.map((year) => (
          <Stack key={year.id} direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <span>
              {year.name} · {year.startDate} to {year.endDate} · {year.status}
            </span>
            {year.status !== 'ACTIVE' ? (
              <AppButton type="button" onClick={() => onActivate(year.id)}>
                Activate
              </AppButton>
            ) : null}
          </Stack>
        ))}
      </Stack>
    </PageLayout>
  )
}
