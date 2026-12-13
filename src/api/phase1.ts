import { apiFetch, getAccessToken, handleOk } from './http'

async function ok<T>(path: string, init?: RequestInit) {
  return apiFetch<T>(path, init).then(handleOk)
}

export type StudentRow = {
  id: number
  name: string
  admissionNo: string
  status: string
  sectionId: number | null
  sectionName: string | null
}

export type NoticeRow = { id: number; title: string; body: string; audienceType: string; createdAt: string; hasFile: boolean }
export type HomeworkRow = { id: number; offeringId: number; title: string; dueAt: string; hasFile: boolean }
export type InvoiceRow = { id: number; studentId: number; studentName: string; dueDate: string; status: string; outstanding: number }
export type MessageRow = { id: number; studentId: number; folder: string; subject: string; body: string; senderName: string; sentAt: string | null }
export type MonthAttendance = { workingDays: number; presentDays: number; days: { date: string; status: string }[] }
export type ResultRow = { assessmentId: number; name: string; marks: number; maxMarks: number }
export type SlotRow = { id: number; subjectName: string; weekday: number; startTime: string; endTime: string }
export type MenuRow = { id: number; group: string; title: string; sortOrder: number; body: string | null; hasFile: boolean }
export type Summary = { presentMarks: number; absentMarks: number; releasedAssessments: number; feeDues: number }

export const phase1 = {
  enquiries: () => ok<{ id: number; applicantName: string; status: string }[]>('/enquiries'),
  createEnquiry: (body: { applicantName: string; phone?: string; notes?: string }) =>
    ok('/enquiries', { method: 'POST', body: JSON.stringify(body) }),
  applications: () => ok<{ id: number; applicantName: string; status: string; academicYearId: number; sectionId: number }[]>('/applications'),
  createApplication: (body: { applicantName: string; academicYearId: number; sectionId: number; enquiryId?: number }) =>
    ok('/applications', { method: 'POST', body: JSON.stringify(body) }),
  acceptApplication: (id: number) => ok(`/applications/${id}/accept`, { method: 'POST' }),
  enroll: (id: number, body: unknown) => ok<StudentRow>(`/applications/${id}/enroll`, { method: 'POST', body: JSON.stringify(body) }),
  students: () => ok<StudentRow[]>('/students'),
  meStudent: () => ok<StudentRow>('/me/student'),
  children: () => ok<StudentRow[]>('/me/children'),
  updateContact: (body: { email?: string; phone?: string }) => ok<void>('/me/contact', { method: 'PUT', body: JSON.stringify(body) }),
  photo: async (studentId: number, file: File) => {
    const data = new FormData()
    data.set('file', file)
    const res = await fetch('/api/v1/students/' + studentId + '/photo', { method: 'POST', body: data, headers: authHeader() })
    if (!res.ok) throw new Error('Could not upload the photo')
  },
  takeAttendance: (body: unknown) => ok<void>('/attendance-sessions', { method: 'POST', body: JSON.stringify(body) }),
  month: (studentId: number, year: number, month: number) =>
    ok<MonthAttendance>(`/students/${studentId}/attendance?year=${year}&month=${month}`),
  createHomework: (body: { offeringId: number; title: string; dueAt: string }) =>
    ok<HomeworkRow>('/homework', { method: 'POST', body: JSON.stringify(body) }),
  homework: (studentId?: number, offeringId?: number) => {
    const params = new URLSearchParams()
    if (studentId) params.set('studentId', String(studentId))
    if (offeringId) params.set('offeringId', String(offeringId))
    const query = params.toString()
    return ok<HomeworkRow[]>(`/homework${query ? `?${query}` : ''}`)
  },
  submitHomework: async (id: number, studentId: number | undefined, file?: File) => {
    const data = new FormData()
    if (studentId) data.set('studentId', String(studentId))
    if (file) data.set('file', file)
    const res = await fetch(`/api/v1/homework/${id}/submissions`, { method: 'POST', body: data, headers: authHeader() })
    if (!res.ok) throw new Error('Could not submit the homework')
  },
  createMaterial: async (offeringId: number, title: string, file: File) => {
    const data = new FormData()
    data.set('offeringId', String(offeringId))
    data.set('title', title)
    data.set('file', file)
    const res = await fetch('/api/v1/materials', { method: 'POST', body: data, headers: authHeader() })
    if (!res.ok) throw new Error('Could not add the material')
  },
  materials: (studentId?: number, offeringId?: number) => {
    const params = new URLSearchParams()
    if (studentId) params.set('studentId', String(studentId))
    if (offeringId) params.set('offeringId', String(offeringId))
    const query = params.toString()
    return ok<{ id: number; title: string }[]>(`/materials${query ? `?${query}` : ''}`)
  },
  createAssessment: (body: { offeringId: number; name: string; maxMarks: number }) =>
    ok<{ id: number; name: string; status: string }>('/assessments', { method: 'POST', body: JSON.stringify(body) }),
  scores: (id: number, scores: { studentId: number; marks: number }[]) =>
    ok<void>(`/assessments/${id}/scores`, { method: 'POST', body: JSON.stringify({ scores }) }),
  release: (id: number) => ok(`/assessments/${id}/release`, { method: 'POST' }),
  results: (studentId: number) => ok<ResultRow[]>(`/students/${studentId}/results`),
  createEvent: (body: { eventDate: string; kind: string; title: string }) =>
    ok('/calendar-events', { method: 'POST', body: JSON.stringify(body) }),
  events: () => ok<{ id: number; eventDate: string; kind: string; title: string }[]>('/calendar-events'),
  timetable: (studentId?: number) => ok<SlotRow[]>(`/my/timetable${studentId ? `?studentId=${studentId}` : ''}`),
  createHead: (name: string) => ok<{ id: number; name: string }>('/fee-heads', { method: 'POST', body: JSON.stringify({ name }) }),
  heads: () => ok<{ id: number; name: string }[]>('/fee-heads'),
  createPlan: (body: unknown) => ok<{ id: number }>('/fee-plans', { method: 'POST', body: JSON.stringify(body) }),
  plans: () => ok<{ id: number; name: string }[]>('/fee-plans'),
  generateInvoices: (planId: number, dueDate: string) =>
    ok<{ created: number }>(`/fee-plans/${planId}/invoices`, { method: 'POST', body: JSON.stringify({ dueDate }) }),
  invoices: (studentId?: number) => ok<InvoiceRow[]>(`/invoices${studentId ? `?studentId=${studentId}` : ''}`),
  collect: (invoiceId: number, amount: number, method: string) =>
    ok(`/invoices/${invoiceId}/receipts`, { method: 'POST', body: JSON.stringify({ amount, method }) }),
  startPayment: (invoiceId: number, amount: number) =>
    ok<{ gatewayRef: string; amount: number }>(`/invoices/${invoiceId}/payments`, { method: 'POST', body: JSON.stringify({ amount }) }),
  defaulters: () => ok<{ studentId: number; studentName: string; admissionNo: string; outstanding: number }[]>('/fees/defaulters'),
  createExpense: (body: { category: string; amount: number; spentOn: string }) =>
    ok('/expenses', { method: 'POST', body: JSON.stringify(body) }),
  expenses: () => ok<{ id: number; category: string; amount: number; spentOn: string }[]>('/expenses'),
  publishNotice: (body: { title: string; body: string; audienceType: string; sectionId?: number }) =>
    ok<NoticeRow>('/notices', { method: 'POST', body: JSON.stringify(body) }),
  notices: (studentId?: number) => ok<NoticeRow[]>(`/notices${studentId ? `?studentId=${studentId}` : ''}`),
  createMenu: (body: { group: string; title: string; sortOrder: number; body?: string }) =>
    ok('/school-menus', { method: 'POST', body: JSON.stringify(body) }),
  menus: () => ok<MenuRow[]>('/school-menus'),
  sendMessage: (body: { studentId: number; subject: string; body: string; teacherEmployeeId: number; draft: boolean }) =>
    ok<MessageRow>('/messages', { method: 'POST', body: JSON.stringify(body) }),
  reply: (id: number, body: string) => ok<MessageRow>(`/messages/${id}/reply`, { method: 'POST', body: JSON.stringify({ body }) }),
  messages: (studentId: number, folder: string) => ok<MessageRow[]>(`/messages?studentId=${studentId}&folder=${folder}`),
  trash: (id: number) => ok<void>(`/messages/${id}/trash`, { method: 'POST' }),
  summary: () => ok<Summary>('/reports/summary'),
}

function authHeader(): Record<string, string> {
  const token = getAccessToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}
