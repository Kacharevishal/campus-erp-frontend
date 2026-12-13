import { Alert, MenuItem, Stack } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { phase1 } from '../api/phase1'
import { useAuth } from '../auth/AuthContext'
import { toErrorMessage } from '../shared/errorMessage'
import { AppButton, AppTextField, PageLayout } from '../shared/ui'

function useError() {
  const [error, setError] = useState('')
  return { error, setError, fail: (caught: unknown, fallback: string) => setError(toErrorMessage(caught, fallback)) }
}

export function AttendancePage() {
  const { error, setError, fail } = useError()
  const [offeringId, setOfferingId] = useState('')
  const [date, setDate] = useState('')
  const [period, setPeriod] = useState('1')
  const [studentId, setStudentId] = useState('')
  const [status, setStatus] = useState('present')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await phase1.takeAttendance({
        offeringId: Number(offeringId),
        sessionDate: date,
        period: Number(period),
        marks: [{ studentId: Number(studentId), status }],
      })
    } catch (caught) {
      fail(caught, 'Could not save attendance')
    }
  }
  return (
    <PageLayout title="Attendance">
      <Stack component="form" spacing={2} onSubmit={submit} sx={{ maxWidth: 480 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <AppTextField label="Offering id" value={offeringId} onChange={(event) => setOfferingId(event.target.value)} required />
        <AppTextField label="Date" type="date" value={date} onChange={(event) => setDate(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} required />
        <AppTextField label="Period" value={period} onChange={(event) => setPeriod(event.target.value)} required />
        <AppTextField label="Student id" value={studentId} onChange={(event) => setStudentId(event.target.value)} required />
        <AppTextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          {['present', 'absent', 'late', 'leave', 'late_join', 'not_available'].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
        </AppTextField>
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Save attendance</AppButton>
      </Stack>
    </PageLayout>
  )
}

export function HomeworkPage() {
  const { error, setError, fail } = useError()
  const [offeringId, setOfferingId] = useState('')
  const [title, setTitle] = useState('')
  const [dueAt, setDueAt] = useState('')
  const [rows, setRows] = useState<{ id: number; title: string }[]>([])
  const load = () => {
    if (!offeringId) return
    phase1.homework(undefined, Number(offeringId)).then(setRows).catch((caught: unknown) => fail(caught, 'Could not load homework'))
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const due = dueAt.length === 16 ? `${dueAt}:00+05:30` : dueAt
      await phase1.createHomework({ offeringId: Number(offeringId), title, dueAt: due })
      setTitle('')
      load()
    } catch (caught) {
      fail(caught, 'Could not add homework')
    }
  }
  return (
    <PageLayout title="Homework">
      <Stack component="form" spacing={2} onSubmit={submit} sx={{ maxWidth: 480, mb: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <AppTextField label="Offering id" value={offeringId} onChange={(event) => setOfferingId(event.target.value)} required />
        <AppTextField label="Title" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <AppTextField label="Due" type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} required />
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add homework</AppButton>
      </Stack>
      <Stack spacing={1}>{rows.map((row) => <span key={row.id}>{row.title}</span>)}</Stack>
    </PageLayout>
  )
}

export function MaterialsPage() {
  const { error, setError, fail } = useError()
  const [offeringId, setOfferingId] = useState('')
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!file) return
    try {
      await phase1.createMaterial(Number(offeringId), title, file)
      setTitle('')
    } catch (caught) {
      fail(caught, 'Could not add the material')
    }
  }
  return (
    <PageLayout title="Materials">
      <Stack component="form" spacing={2} onSubmit={submit} sx={{ maxWidth: 480 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <AppTextField label="Offering id" value={offeringId} onChange={(event) => setOfferingId(event.target.value)} required />
        <AppTextField label="Title" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <input type="file" onChange={(event) => setFile(event.target.files?.[0] ?? null)} required />
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add material</AppButton>
      </Stack>
    </PageLayout>
  )
}

export function MarksPage() {
  const { hasPermission } = useAuth()
  const { error, setError, fail } = useError()
  const [offeringId, setOfferingId] = useState('')
  const [name, setName] = useState('')
  const [maxMarks, setMaxMarks] = useState('100')
  const [assessmentId, setAssessmentId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [marks, setMarks] = useState('')
  const create = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const created = await phase1.createAssessment({ offeringId: Number(offeringId), name, maxMarks: Number(maxMarks) })
      setAssessmentId(String(created.id))
    } catch (caught) {
      fail(caught, 'Could not create the assessment')
    }
  }
  const saveScores = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await phase1.scores(Number(assessmentId), [{ studentId: Number(studentId), marks: Number(marks) }])
    } catch (caught) {
      fail(caught, 'Could not save marks')
    }
  }
  return (
    <PageLayout title="Marks">
      {error && <Alert severity="error">{error}</Alert>}
      {hasPermission('marks.enter') && (
        <Stack component="form" spacing={2} onSubmit={create} sx={{ maxWidth: 480, mb: 3 }}>
          <AppTextField label="Offering id" value={offeringId} onChange={(event) => setOfferingId(event.target.value)} required />
          <AppTextField label="Assessment" value={name} onChange={(event) => setName(event.target.value)} required />
          <AppTextField label="Maximum" value={maxMarks} onChange={(event) => setMaxMarks(event.target.value)} required />
          <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Create assessment</AppButton>
        </Stack>
      )}
      {hasPermission('marks.enter') && (
        <Stack component="form" spacing={2} onSubmit={saveScores} sx={{ maxWidth: 480, mb: 3 }}>
          <AppTextField label="Assessment id" value={assessmentId} onChange={(event) => setAssessmentId(event.target.value)} required />
          <AppTextField label="Student id" value={studentId} onChange={(event) => setStudentId(event.target.value)} required />
          <AppTextField label="Marks" value={marks} onChange={(event) => setMarks(event.target.value)} required />
          <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Save marks</AppButton>
        </Stack>
      )}
      {hasPermission('marks.publish') && (
        <AppButton type="button" onClick={() => phase1.release(Number(assessmentId)).catch((caught: unknown) => fail(caught, 'Could not release'))}>Release assessment</AppButton>
      )}
    </PageLayout>
  )
}

export function FeesPage() {
  const { hasPermission } = useAuth()
  const { error, setError, fail } = useError()
  const [head, setHead] = useState('')
  const [heads, setHeads] = useState<{ id: number; name: string }[]>([])
  const [plans, setPlans] = useState<{ id: number; name: string }[]>([])
  const [defaulters, setDefaulters] = useState<{ studentName: string; outstanding: number }[]>([])
  const [yearId, setYearId] = useState('')
  const [classId, setClassId] = useState('')
  const [planName, setPlanName] = useState('')
  const [amount, setAmount] = useState('')
  const [planId, setPlanId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [invoiceId, setInvoiceId] = useState('')
  const [paid, setPaid] = useState('')
  useEffect(() => {
    if (hasPermission('fees.plan')) {
      phase1.heads().then(setHeads).catch((caught: unknown) => fail(caught, 'Could not load fee heads'))
      phase1.plans().then(setPlans).catch(() => undefined)
    }
    if (hasPermission('fees.plan') || hasPermission('fees.collect')) {
      phase1.defaulters().then(setDefaulters).catch(() => undefined)
    }
  }, [hasPermission])
  return (
    <PageLayout title="Fees">
      {error && <Alert severity="error">{error}</Alert>}
      {hasPermission('fees.plan') && (
        <Stack spacing={2} sx={{ maxWidth: 480, mb: 3 }}>
          <Stack component="form" spacing={2} onSubmit={async (event) => {
            event.preventDefault()
            setError('')
            try {
              await phase1.createHead(head)
              setHeads(await phase1.heads())
              setHead('')
            } catch (caught) { fail(caught, 'Could not add the fee head') }
          }}>
            <AppTextField label="Fee head" value={head} onChange={(event) => setHead(event.target.value)} required />
            <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add fee head</AppButton>
          </Stack>
          <span>{heads.map((item) => `${item.id} ${item.name}`).join(', ') || 'No fee heads yet.'}</span>
          <Stack component="form" spacing={2} onSubmit={async (event) => {
            event.preventDefault()
            setError('')
            try {
              await phase1.createPlan({ academicYearId: Number(yearId), classId: Number(classId), name: planName, items: [{ feeHeadId: heads[0]?.id, amount: Number(amount) }] })
              setPlans(await phase1.plans())
            } catch (caught) { fail(caught, 'Could not add the fee plan') }
          }}>
            <AppTextField label="Year id" value={yearId} onChange={(event) => setYearId(event.target.value)} required />
            <AppTextField label="Class id" value={classId} onChange={(event) => setClassId(event.target.value)} required />
            <AppTextField label="Plan name" value={planName} onChange={(event) => setPlanName(event.target.value)} required />
            <AppTextField label="Amount" value={amount} onChange={(event) => setAmount(event.target.value)} required />
            <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add fee plan</AppButton>
          </Stack>
          <span>{plans.map((item) => `${item.id} ${item.name}`).join(', ')}</span>
          <Stack component="form" spacing={2} onSubmit={async (event) => {
            event.preventDefault()
            try { await phase1.generateInvoices(Number(planId), dueDate) } catch (caught) { fail(caught, 'Could not generate invoices') }
          }}>
            <AppTextField label="Plan id" value={planId} onChange={(event) => setPlanId(event.target.value)} required />
            <AppTextField label="Due date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} required />
            <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Generate invoices</AppButton>
          </Stack>
        </Stack>
      )}
      {hasPermission('fees.collect') && (
        <Stack component="form" spacing={2} onSubmit={async (event) => {
          event.preventDefault()
          try { await phase1.collect(Number(invoiceId), Number(paid), 'CASH') } catch (caught) { fail(caught, 'Could not record the receipt') }
        }} sx={{ maxWidth: 480, mb: 3 }}>
          <AppTextField label="Invoice id" value={invoiceId} onChange={(event) => setInvoiceId(event.target.value)} required />
          <AppTextField label="Amount" value={paid} onChange={(event) => setPaid(event.target.value)} required />
          <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Record cash receipt</AppButton>
        </Stack>
      )}
      <Stack spacing={1}>
        {defaulters.map((row) => <span key={row.studentName}>{row.studentName} · due {row.outstanding}</span>)}
      </Stack>
    </PageLayout>
  )
}

export function NoticesPage() {
  const { hasPermission } = useAuth()
  const { error, fail } = useError()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [rows, setRows] = useState<{ id: number; title: string }[]>([])
  const [eventTitle, setEventTitle] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [menuTitle, setMenuTitle] = useState('')
  useEffect(() => { phase1.notices().then(setRows).catch((caught: unknown) => fail(caught, 'Could not load notices')) }, [])
  return (
    <PageLayout title="Notices">
      {error && <Alert severity="error">{error}</Alert>}
      {hasPermission('notices.publish') && (
        <Stack component="form" spacing={2} sx={{ maxWidth: 480, mb: 3 }} onSubmit={async (event) => {
          event.preventDefault()
          try {
            await phase1.publishNotice({ title, body, audienceType: 'SCHOOL' })
            setRows(await phase1.notices())
          } catch (caught) { fail(caught, 'Could not publish the notice') }
        }}>
          <AppTextField label="Title" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <AppTextField label="Body" value={body} onChange={(event) => setBody(event.target.value)} required />
          <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Publish to the school</AppButton>
        </Stack>
      )}
      <Stack spacing={1} sx={{ mb: 3 }}>{rows.map((row) => <span key={row.id}>{row.title}</span>)}</Stack>
      {hasPermission('notices.publish') && (
        <>
          <Stack component="form" spacing={2} sx={{ maxWidth: 480, mb: 3 }} onSubmit={async (event) => {
            event.preventDefault()
            try { await phase1.createEvent({ eventDate, kind: 'HOLIDAY', title: eventTitle }) } catch (caught) { fail(caught, 'Could not add the calendar event') }
          }}>
            <AppTextField label="Holiday date" type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} required />
            <AppTextField label="Holiday title" value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} required />
            <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add holiday</AppButton>
          </Stack>
          <Stack component="form" spacing={2} sx={{ maxWidth: 480 }} onSubmit={async (event) => {
            event.preventDefault()
            try { await phase1.createMenu({ group: 'MENU', title: menuTitle, sortOrder: 1 }) } catch (caught) { fail(caught, 'Could not add the menu') }
          }}>
            <AppTextField label="School menu title" value={menuTitle} onChange={(event) => setMenuTitle(event.target.value)} required />
            <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add menu item</AppButton>
          </Stack>
        </>
      )}
    </PageLayout>
  )
}

export function MessagesPage() {
  const { error, fail } = useError()
  const [studentId, setStudentId] = useState('')
  const [rows, setRows] = useState<{ id: number; subject: string; body: string }[]>([])
  const [reply, setReply] = useState('')
  const load = () => {
    if (!studentId) return
    phase1.messages(Number(studentId), 'INBOX').then(setRows).catch((caught: unknown) => fail(caught, 'Could not load messages'))
  }
  return (
    <PageLayout title="Messages">
      {error && <Alert severity="error">{error}</Alert>}
      <Stack spacing={2} sx={{ maxWidth: 480, mb: 2 }}>
        <AppTextField label="Student id" value={studentId} onChange={(event) => setStudentId(event.target.value)} />
        <AppButton type="button" onClick={load}>Load inbox</AppButton>
      </Stack>
      <Stack spacing={2}>
        {rows.map((row) => (
          <Stack key={row.id} spacing={1}>
            <span>{row.subject}: {row.body}</span>
            <Stack direction="row" spacing={1}>
              <AppTextField label="Reply" value={reply} onChange={(event) => setReply(event.target.value)} />
              <AppButton type="button" onClick={() => phase1.reply(row.id, reply).then(load).catch((caught: unknown) => fail(caught, 'Could not reply'))}>Reply</AppButton>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </PageLayout>
  )
}
