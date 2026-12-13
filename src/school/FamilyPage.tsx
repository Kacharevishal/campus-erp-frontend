import { Alert, MenuItem, Stack } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { phase1, type InvoiceRow, type MessageRow, type MonthAttendance, type NoticeRow, type StudentRow } from '../api/phase1'
import { useAuth } from '../auth/AuthContext'
import { toErrorMessage } from '../shared/errorMessage'
import { AppButton, AppTextField, PageLayout } from '../shared/ui'

export default function FamilyPage() {
  const { hasRole } = useAuth()
  const location = useLocation()
  const [children, setChildren] = useState<StudentRow[]>([])
  const [childId, setChildId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [notices, setNotices] = useState<NoticeRow[]>([])
  const [month, setMonth] = useState<MonthAttendance | null>(null)
  const [invoices, setInvoices] = useState<InvoiceRow[]>([])
  const [homework, setHomework] = useState<{ id: number; title: string }[]>([])
  const [messages, setMessages] = useState<MessageRow[]>([])
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [teacherId, setTeacherId] = useState('')
  const [phone, setPhone] = useState('')
  const [menus, setMenus] = useState<{ id: number; title: string; group: string }[]>([])
  const section = location.pathname.split('/').pop() ?? 'notices'

  useEffect(() => {
    const load = hasRole('PARENT') ? phase1.children() : phase1.meStudent().then((student) => [student])
    load.then((rows) => {
      setChildren(rows)
      setChildId((current) => current ?? rows[0]?.id ?? null)
    }).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load the student')))
  }, [hasRole])

  useEffect(() => {
    if (!childId) return
    const studentId = hasRole('PARENT') ? childId : undefined
    if (section === 'notices') phase1.notices(studentId).then(setNotices).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load notices')))
    if (section === 'attendance') {
      const now = new Date()
      phase1.month(childId, now.getFullYear(), now.getMonth() + 1).then(setMonth).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load attendance')))
    }
    if (section === 'fees') phase1.invoices(studentId ?? childId).then(setInvoices).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load fees')))
    if (section === 'homework') phase1.homework(studentId).then(setHomework).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load homework')))
    if (section === 'messages') phase1.messages(childId, 'INBOX').then(setMessages).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load messages')))
    if (section === 'menus') phase1.menus().then(setMenus).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load menus')))
  }, [childId, section, hasRole])

  const send = async (event: FormEvent) => {
    event.preventDefault()
    if (!childId) return
    try {
      await phase1.sendMessage({ studentId: childId, subject, body, teacherEmployeeId: Number(teacherId), draft: false })
      setMessages(await phase1.messages(childId, 'SENT'))
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not send the message'))
    }
  }

  return (
    <PageLayout title="My school">
      {error && <Alert severity="error">{error}</Alert>}
      {hasRole('PARENT') && (
        <AppTextField select label="Child" value={childId == null ? '' : String(childId)} onChange={(event) => setChildId(Number(event.target.value))} sx={{ maxWidth: 320, mb: 2 }}>
          {children.map((child) => <MenuItem key={child.id} value={String(child.id)}>{child.name}</MenuItem>)}
        </AppTextField>
      )}
      {section === 'notices' && <Stack spacing={1}>{notices.map((row) => <span key={row.id}>{row.title}{row.hasFile ? ' · file' : ''}<br />{row.body}</span>)}</Stack>}
      {section === 'attendance' && month && (
        <Stack spacing={1}>
          <span>Working days {month.workingDays}. Present {month.presentDays}.</span>
          {month.days.map((day) => <span key={day.date}>{day.date} · {day.status}</span>)}
        </Stack>
      )}
      {section === 'timetable' && <Timetable childId={hasRole('PARENT') ? childId : undefined} />}
      {section === 'fees' && (
        <Stack spacing={1}>
          {invoices.map((row) => (
            <span key={row.id}>{row.studentName} · {row.status} · {row.outstanding}
              {hasRole('PARENT') && row.outstanding > 0 ? (
                <AppButton type="button" onClick={() => phase1.startPayment(row.id, row.outstanding).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not start payment')))}>Pay</AppButton>
              ) : null}
            </span>
          ))}
        </Stack>
      )}
      {section === 'homework' && (
        <Stack spacing={1}>
          {homework.map((row) => (
            <span key={row.id}>{row.title}
              <AppButton type="button" onClick={() => phase1.submitHomework(row.id, hasRole('PARENT') ? childId ?? undefined : undefined).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not submit')))}>Submit</AppButton>
            </span>
          ))}
        </Stack>
      )}
      {section === 'messages' && (
        <Stack spacing={2}>
          {messages.map((row) => <span key={row.id}>{row.subject} · {row.senderName}<br />{row.body}</span>)}
          <Stack component="form" spacing={2} onSubmit={send} sx={{ maxWidth: 480 }}>
            <AppTextField label="Teacher id" value={teacherId} onChange={(event) => setTeacherId(event.target.value)} required />
            <AppTextField label="Subject" value={subject} onChange={(event) => setSubject(event.target.value)} required />
            <AppTextField label="Message" value={body} onChange={(event) => setBody(event.target.value)} required />
            <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Send</AppButton>
          </Stack>
        </Stack>
      )}
      {section === 'profile' && (
        <Stack spacing={2} sx={{ maxWidth: 480 }}>
          <AppTextField label="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
          <AppButton type="button" onClick={() => phase1.updateContact({ phone }).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not update the profile')))}>Save phone</AppButton>
          {childId && <input type="file" onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) phase1.photo(childId, file).catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not upload the photo')))
          }} />}
        </Stack>
      )}
      {section === 'menus' && <Stack spacing={1}>{menus.map((row) => <span key={row.id}>{row.group} · {row.title}</span>)}</Stack>}
    </PageLayout>
  )
}

function Timetable({ childId }: { childId?: number | null }) {
  const [rows, setRows] = useState<{ id: number; subjectName: string; weekday: number; startTime: string; endTime: string }[]>([])
  useEffect(() => {
    phase1.timetable(childId ?? undefined).then(setRows).catch(() => undefined)
  }, [childId])
  return <Stack spacing={1}>{rows.map((row) => <span key={row.id}>Day {row.weekday} · {row.startTime}–{row.endTime} · {row.subjectName}</span>)}</Stack>
}
