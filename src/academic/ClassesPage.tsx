import { Alert, MenuItem, Stack } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import {
  createClass,
  createOffering,
  createSection,
  createSubject,
  listClasses,
  listOfferings,
  listSections,
  listSubjects,
  listYears,
  type Offering,
  type SchoolClass,
  type Section,
  type Subject,
  type AcademicYear,
} from '../api/academic'
import { listEmployees, type Employee } from '../api/employees'
import { AppButton, AppTextField, PageLayout } from '../shared/ui'
import { toErrorMessage } from '../shared/errorMessage'

export default function ClassesPage() {
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [sections, setSections] = useState<Section[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [years, setYears] = useState<AcademicYear[]>([])
  const [staff, setStaff] = useState<Employee[]>([])
  const [offerings, setOfferings] = useState<Offering[]>([])
  const [className, setClassName] = useState('')
  const [sequence, setSequence] = useState('1')
  const [sectionClassId, setSectionClassId] = useState('')
  const [sectionName, setSectionName] = useState('')
  const [subjectName, setSubjectName] = useState('')
  const [yearId, setYearId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [sectionId, setSectionId] = useState('')
  const [teacherId, setTeacherId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    Promise.all([listClasses(), listSections(), listSubjects(), listYears(), listEmployees(), listOfferings()])
      .then(([classPage, sectionRows, subjectPage, yearPage, staffPage, offeringRows]) => {
        setClasses(classPage.items)
        setSections(sectionRows)
        setSubjects(subjectPage.items)
        setYears(yearPage.items)
        setStaff(staffPage.items)
        setOfferings(offeringRows)
      })
      .catch((caught: unknown) => setError(toErrorMessage(caught, 'Could not load classes')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const addClass = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await createClass({ name: className, sequence: Number(sequence) })
      setClassName('')
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not add the class'))
    }
  }

  const addSection = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await createSection({ classId: Number(sectionClassId), name: sectionName })
      setSectionName('')
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not add the section'))
    }
  }

  const addSubject = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await createSubject({ name: subjectName })
      setSubjectName('')
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not add the subject'))
    }
  }

  const addOffering = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await createOffering({
        academicYearId: Number(yearId),
        subjectId: Number(subjectId),
        sectionId: Number(sectionId),
        teacherEmployeeId: Number(teacherId),
      })
      load()
    } catch (caught) {
      setError(toErrorMessage(caught, 'Could not add the offering'))
    }
  }

  return (
    <PageLayout title="Classes">
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? 'Loading classes…' : null}
      <Stack component="form" spacing={2} onSubmit={addClass} sx={{ maxWidth: 480, mb: 3 }}>
        <AppTextField label="Class name" value={className} onChange={(event) => setClassName(event.target.value)} required />
        <AppTextField label="Sequence" type="number" value={sequence} onChange={(event) => setSequence(event.target.value)} required />
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add class</AppButton>
      </Stack>
      <Stack spacing={1} sx={{ mb: 3 }}>
        {classes.map((item) => (
          <span key={item.id}>{item.sequence}. {item.name}</span>
        ))}
        {!loading && classes.length === 0 ? 'No classes yet.' : null}
      </Stack>
      <Stack component="form" spacing={2} onSubmit={addSection} sx={{ maxWidth: 480, mb: 3 }}>
        <AppTextField select label="Class" value={sectionClassId} onChange={(event) => setSectionClassId(event.target.value)} required>
          {classes.map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>
          ))}
        </AppTextField>
        <AppTextField label="Section name" value={sectionName} onChange={(event) => setSectionName(event.target.value)} required />
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add section</AppButton>
      </Stack>
      <Stack spacing={1} sx={{ mb: 3 }}>
        {sections.map((item) => (
          <span key={item.id}>{item.className} · {item.name}</span>
        ))}
      </Stack>
      <Stack component="form" spacing={2} onSubmit={addSubject} sx={{ maxWidth: 480, mb: 3 }}>
        <AppTextField label="Subject" value={subjectName} onChange={(event) => setSubjectName(event.target.value)} required />
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Add subject</AppButton>
      </Stack>
      <Stack spacing={1} sx={{ mb: 3 }}>
        {subjects.map((item) => (
          <span key={item.id}>{item.name}</span>
        ))}
      </Stack>
      <Stack component="form" spacing={2} onSubmit={addOffering} sx={{ maxWidth: 480 }}>
        <AppTextField select label="Academic year" value={yearId} onChange={(event) => setYearId(event.target.value)} required>
          {years.map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>
          ))}
        </AppTextField>
        <AppTextField select label="Subject" value={subjectId} onChange={(event) => setSubjectId(event.target.value)} required>
          {subjects.map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>
          ))}
        </AppTextField>
        <AppTextField select label="Section" value={sectionId} onChange={(event) => setSectionId(event.target.value)} required>
          {sections.map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>{item.className} {item.name}</MenuItem>
          ))}
        </AppTextField>
        <AppTextField select label="Teacher" value={teacherId} onChange={(event) => setTeacherId(event.target.value)} required>
          {staff.map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>
          ))}
        </AppTextField>
        <AppButton type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>Assign subject</AppButton>
      </Stack>
      <Stack spacing={1} sx={{ mt: 2 }}>
        {offerings.map((item) => (
          <span key={item.id}>{item.subjectName} · section {item.sectionId} · teacher {item.teacherEmployeeId}</span>
        ))}
      </Stack>
    </PageLayout>
  )
}
