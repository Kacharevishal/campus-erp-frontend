import { apiFetch, buildPageParams, handleOk } from './http'

export type Page<T> = { items: T[]; total: number }

export type AcademicYear = {
  id: number
  name: string
  startDate: string
  endDate: string
  status: string
}

export type SchoolClass = { id: number; name: string; sequence: number }

export type Section = {
  id: number
  classId: number
  className: string
  name: string
  classTeacherEmployeeId: number | null
}

export type Subject = { id: number; name: string }

export type Offering = {
  id: number
  academicYearId: number
  subjectId: number
  subjectName: string
  sectionId: number
  teacherEmployeeId: number
}

export type TimetableSlot = {
  id: number
  offeringId: number
  weekday: number
  startTime: string
  endTime: string
}

export function listYears() {
  return apiFetch<Page<AcademicYear>>(`/academic-years${buildPageParams(0, 50)}`).then(handleOk)
}

export function createYear(input: { name: string; startDate: string; endDate: string }) {
  return apiFetch<AcademicYear>('/academic-years', { method: 'POST', body: JSON.stringify(input) }).then(handleOk)
}

export function activateYear(id: number) {
  return apiFetch<AcademicYear>(`/academic-years/${id}/activate`, { method: 'POST' }).then(handleOk)
}

export function listClasses() {
  return apiFetch<Page<SchoolClass>>(`/classes${buildPageParams(0, 100)}`).then(handleOk)
}

export function createClass(input: { name: string; sequence: number }) {
  return apiFetch<SchoolClass>('/classes', { method: 'POST', body: JSON.stringify(input) }).then(handleOk)
}

export function listSections() {
  return apiFetch<Section[]>('/sections').then(handleOk)
}

export function createSection(input: { classId: number; name: string; classTeacherEmployeeId?: number | null }) {
  return apiFetch<Section>('/sections', { method: 'POST', body: JSON.stringify(input) }).then(handleOk)
}

export function listSubjects() {
  return apiFetch<Page<Subject>>(`/subjects${buildPageParams(0, 100)}`).then(handleOk)
}

export function createSubject(input: { name: string }) {
  return apiFetch<Subject>('/subjects', { method: 'POST', body: JSON.stringify(input) }).then(handleOk)
}

export function listOfferings() {
  return apiFetch<Offering[]>('/offerings').then(handleOk)
}

export function createOffering(input: {
  academicYearId: number
  subjectId: number
  sectionId: number
  teacherEmployeeId: number
}) {
  return apiFetch<Offering>('/offerings', { method: 'POST', body: JSON.stringify(input) }).then(handleOk)
}

export function listSlots() {
  return apiFetch<TimetableSlot[]>('/timetable-slots').then(handleOk)
}

export function createSlot(input: { offeringId: number; weekday: number; startTime: string; endTime: string }) {
  return apiFetch<TimetableSlot>('/timetable-slots', { method: 'POST', body: JSON.stringify(input) }).then(handleOk)
}
