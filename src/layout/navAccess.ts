import type { UserInfo } from '../types/auth'

export type NavItem = {
  label: string
  path: string
  roles?: string[]
  permission?: string
}

export type NavSection = {
  id: string
  label: string
  collapsible: boolean
  items: NavItem[]
}

export type NavAccess = {
  user: UserInfo | null
  hasRole: (role: string) => boolean
  hasPermission: (code: string) => boolean
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'platform',
    label: 'Platform',
    collapsible: false,
    items: [{ label: 'Schools', path: '/schools', permission: 'schools.manage' }],
  },
  {
    id: 'general',
    label: 'General',
    collapsible: false,
    items: [{ label: 'Home', path: '/' }],
  },
  {
    id: 'school',
    label: 'School',
    collapsible: false,
    items: [
      { label: 'Staff', path: '/staff', permission: 'employees.write' },
      { label: 'Academic years', path: '/academic-years', permission: 'classes.write' },
      { label: 'Classes', path: '/classes', permission: 'classes.write' },
      { label: 'Timetable', path: '/timetable', permission: 'timetable.write' },
      { label: 'Admission', path: '/admission', permission: 'admissions.read' },
      { label: 'Students', path: '/students', permission: 'students.read' },
      { label: 'Attendance', path: '/attendance', permission: 'attendance.mark' },
      { label: 'Homework', path: '/homework', permission: 'homework.write' },
      { label: 'Materials', path: '/materials', permission: 'materials.write' },
      { label: 'Marks', path: '/marks', permission: 'marks.enter' },
      { label: 'Marks', path: '/marks', permission: 'marks.publish' },
      { label: 'Fees', path: '/fees', permission: 'fees.plan' },
      { label: 'Fees', path: '/fees', permission: 'fees.collect' },
      { label: 'Notices', path: '/notices', permission: 'notices.publish' },
      { label: 'Messages', path: '/messages', permission: 'messages.send' },
    ],
  },
  {
    id: 'family',
    label: 'My school',
    collapsible: false,
    items: [
      { label: 'Notices', path: '/my/notices' },
      { label: 'Attendance', path: '/my/attendance' },
      { label: 'Timetable', path: '/my/timetable' },
      { label: 'Fees', path: '/my/fees' },
      { label: 'Homework', path: '/my/homework' },
      { label: 'Messages', path: '/my/messages' },
      { label: 'Menus', path: '/my/menus' },
      { label: 'Profile', path: '/my/profile' },
    ],
  },
]

export function itemVisible(item: NavItem, access: NavAccess): boolean {
  if (item.permission) return access.hasPermission(item.permission)
  if (!item.roles?.length) return true
  return item.roles.some((role) => access.hasRole(role))
}

function familyOnly(access: NavAccess): boolean {
  const staff = ['schools.manage', 'employees.write', 'classes.write', 'admissions.read', 'students.read', 'attendance.mark', 'homework.write', 'materials.write', 'marks.enter', 'marks.publish', 'fees.plan', 'fees.collect', 'notices.publish']
  return !staff.some((code) => access.hasPermission(code)) && (access.hasRole('STUDENT') || access.hasRole('PARENT'))
}

export function visibleNavSections(access: NavAccess): NavSection[] {
  const platformOnly = access.hasRole('SUPER_ADMIN') && access.user?.schoolId == null
  const family = familyOnly(access)
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => itemVisible(item, access)).filter((item, index, all) => all.findIndex((other) => other.path === item.path) === index),
  }))
    .filter((section) => section.items.length > 0)
    .filter((section) => !platformOnly || section.id === 'platform')
    .filter((section) => (family ? section.id === 'family' : section.id !== 'family'))
}

export function defaultLandingPath(access: NavAccess): string {
  if (access.hasRole('SUPER_ADMIN') && access.user?.schoolId == null) {
    return '/schools'
  }
  return '/'
}
