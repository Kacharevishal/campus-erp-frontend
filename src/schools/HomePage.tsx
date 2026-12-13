import { useEffect, useState } from 'react'
import { phase1, type Summary } from '../api/phase1'
import { PageLayout } from '../shared/ui'
import { useAuth } from '../auth/AuthContext'

export function HomePage() {
  const { user, hasPermission } = useAuth()
  const reports = hasPermission('attendance.read') && hasPermission('results.read') && hasPermission('fees.read')
  const [summary, setSummary] = useState<Summary | null>(null)

  useEffect(() => {
    if (!reports) return
    phase1.summary().then(setSummary).catch(() => undefined)
  }, [reports])

  return (
    <PageLayout title="Home">
      {user?.email}
      {summary
        ? ` Present marks ${summary.presentMarks}. Absent marks ${summary.absentMarks}. Released assessments ${summary.releasedAssessments}. Fee dues ${summary.feeDues}.`
        : hasPermission('classes.write')
          ? ' Staff, academic years, classes, and the timetable are open for this school.'
          : hasPermission('schools.manage')
            ? ' Open Schools to add a school, then its principal and school administrator.'
            : ' This part of Campus ERP is not open yet.'}
    </PageLayout>
  )
}
