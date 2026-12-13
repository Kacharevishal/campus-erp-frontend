import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import ProtectedRoute from './auth/ProtectedRoute'
import AppShell from './layout/AppShell'
import HomeRoute from './layout/HomeRoute'
import { LoadingSpinner } from './shared/ui'

const LoginPage = lazy(() => import('./auth/LoginPage'))
const SchoolsPage = lazy(() => import('./schools/SchoolsPage'))
const StaffPage = lazy(() => import('./people/StaffPage'))
const YearsPage = lazy(() => import('./academic/YearsPage'))
const ClassesPage = lazy(() => import('./academic/ClassesPage'))
const TimetablePage = lazy(() => import('./academic/TimetablePage'))
const AdmissionPage = lazy(() => import('./school/AdmissionPage'))
const StudentsPage = lazy(() => import('./school/StudentsPage'))
const FamilyPage = lazy(() => import('./school/FamilyPage'))
const WorkPages = () => import('./school/WorkPages')
const AttendancePage = lazy(() => WorkPages().then((mod) => ({ default: mod.AttendancePage })))
const HomeworkPage = lazy(() => WorkPages().then((mod) => ({ default: mod.HomeworkPage })))
const MaterialsPage = lazy(() => WorkPages().then((mod) => ({ default: mod.MaterialsPage })))
const MarksPage = lazy(() => WorkPages().then((mod) => ({ default: mod.MarksPage })))
const FeesPage = lazy(() => WorkPages().then((mod) => ({ default: mod.FeesPage })))
const NoticesPage = lazy(() => WorkPages().then((mod) => ({ default: mod.NoticesPage })))
const MessagesPage = lazy(() => WorkPages().then((mod) => ({ default: mod.MessagesPage })))

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<HomeRoute />} />
              <Route
                path="/schools"
                element={
                  <ProtectedRoute requiredPermissions={['schools.manage']}>
                    <SchoolsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff"
                element={
                  <ProtectedRoute requiredPermissions={['employees.write']}>
                    <StaffPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academic-years"
                element={
                  <ProtectedRoute requiredPermissions={['classes.write']}>
                    <YearsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/classes"
                element={
                  <ProtectedRoute requiredPermissions={['classes.write']}>
                    <ClassesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/timetable"
                element={
                  <ProtectedRoute requiredPermissions={['timetable.write']}>
                    <TimetablePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/admission" element={<ProtectedRoute requiredPermissions={['admissions.read']}><AdmissionPage /></ProtectedRoute>} />
              <Route path="/students" element={<ProtectedRoute requiredPermissions={['students.read']}><StudentsPage /></ProtectedRoute>} />
              <Route path="/attendance" element={<ProtectedRoute requiredPermissions={['attendance.mark']}><AttendancePage /></ProtectedRoute>} />
              <Route path="/homework" element={<ProtectedRoute requiredPermissions={['homework.write']}><HomeworkPage /></ProtectedRoute>} />
              <Route path="/materials" element={<ProtectedRoute requiredPermissions={['materials.write']}><MaterialsPage /></ProtectedRoute>} />
              <Route path="/marks" element={<ProtectedRoute requiredPermissions={['marks.enter', 'marks.publish']}><MarksPage /></ProtectedRoute>} />
              <Route path="/fees" element={<ProtectedRoute requiredPermissions={['fees.plan', 'fees.collect']}><FeesPage /></ProtectedRoute>} />
              <Route path="/notices" element={<ProtectedRoute requiredPermissions={['notices.publish']}><NoticesPage /></ProtectedRoute>} />
              <Route path="/messages" element={<ProtectedRoute requiredPermissions={['messages.send']}><MessagesPage /></ProtectedRoute>} />
              <Route path="/my/:section" element={<ProtectedRoute requiredPermissions={['attendance.read']}><FamilyPage /></ProtectedRoute>} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}
