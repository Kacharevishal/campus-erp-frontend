import { Alert, MenuItem, Stack } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { createSlot, listOfferings, listSlots, type Offering, type TimetableSlot } from '../api/academic'
import { AppButton, AppTextField, PageLayout } from '../shared/ui'
import { toErrorMessage } from '../shared/errorMessage'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function TimetablePage() {
  const [offerings, setOfferings] = useState<Offering[]>([])
  const [slots, setSlots] = useState<TimetableSlot[]>([])
  const [offeringId, setOfferingId] = useState('')
  const [weekday, setWeekday] = useState('1')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('09:40')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    Promise.all([listOfferings(), listSlots()])
      .then(([offeringRows, slotRows]) => {
        setOfferings(offeringRows)
        setSlots(slotRows)
      })
      .catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load the timetable')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await createSlot({
        offeringId: Number(offeringId),
        weekday: Number(weekday),
        startTime,
        endTime,
      })
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not add the period'))
    }
  }

  return (
    <PageLayout title="Timetable">
      <Stack component="form" spacing={2} onSubmit={onSubmit} sx={{ maxWidth: 480, mb: 3 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <AppTextField select label="Offering" value={offeringId} onChange={(event) => setOfferingId(event.target.value)} required>
          {offerings.map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>
              {item.subjectName} · section {item.sectionId}
            </MenuItem>
          ))}
        </AppTextField>
        <AppTextField select label="Weekday" value={weekday} onChange={(event) => setWeekday(event.target.value)}>
          {DAYS.map((day, index) => (
            <MenuItem key={day} value={String(index + 1)}>{day}</MenuItem>
          ))}
        </AppTextField>
        <AppTextField label="Starts" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} required />
        <AppTextField label="Ends" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} required />
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add period</AppButton>
      </Stack>
      <Stack spacing={1}>
        {loading ? 'Loading timetable…' : null}
        {!loading && slots.length === 0 ? 'No periods yet.' : null}
        {slots.map((slot) => (
          <span key={slot.id}>
            {DAYS[slot.weekday - 1]} · {slot.startTime}–{slot.endTime} · offering {slot.offeringId}
          </span>
        ))}
      </Stack>
    </PageLayout>
  )
}
