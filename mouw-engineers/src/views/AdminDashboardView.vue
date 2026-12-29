<script setup>
import { computed, onMounted, ref } from 'vue'
import PortalShell from '../components/PortalShell.vue'
import {
  deleteAdminEmployee,
  deleteAdminProject,
  deleteAdminTimesheet,
  downloadApplicationFile,
  downloadResume,
  fetchAdminEmployees,
  fetchAdminProjects,
  fetchAdminTimesheets,
  fetchAdminUsers,
  fetchHrApplications,
  fetchHrContactInquiries,
  getStoredUser,
  reviewAdminTimesheet,
  saveAdminEmployee,
  saveAdminProject,
  saveAdminTimesheet,
} from '../services/portalApi'

const downloadLoadingKey = ref('')
const loading = ref(true)
const errorMessage = ref('')
const adminUser = ref(getStoredUser())
const users = ref([])
const applications = ref([])
const contactInquiries = ref([])
const employees = ref([])
const projects = ref([])
const timesheets = ref([])
const adminTab = ref('operations')
const adminNav = [
  { id: 'operations', label: 'Overview', icon: 'mdi-view-dashboard-outline' },
  { id: 'employees', label: 'Employees', icon: 'mdi-account-group-outline' },
  { id: 'projects', label: 'Projects', icon: 'mdi-folder-outline' },
  { id: 'timesheets', label: 'Timesheets', icon: 'mdi-clock-check-outline' },
]
const employeeSaving = ref(false)
const employeeDeleting = ref(false)
const projectSaving = ref(false)
const projectDeleting = ref(false)
const reviewSaving = ref(false)
const timesheetSaving = ref(false)
const timesheetDeleting = ref(false)
const notice = ref('')
const employeeForm = ref(emptyEmployeeForm())
const projectForm = ref(emptyProjectForm())
const timesheetForm = ref(emptyTimesheetForm())
const reviewDialog = ref(false)
const reviewTarget = ref(null)
const reviewNote = ref('')
const timesheetDialog = ref(false)
const deleteDialog = ref(false)
const deleteTarget = ref(null)
const exportLoading = ref('')
const timesheetFilters = ref(emptyTimesheetFilters())
const timesheetFolder = ref('review')
const timesheetFolders = [
  { id: 'review', label: 'Review', status: 'SUBMITTED' },
  { id: 'approved', label: 'Approved', status: 'APPROVED' },
  { id: 'rejected', label: 'Rejected', status: 'REJECTED' },
]

const userCount = computed(() => users.value.length)
const applicationCount = computed(() => applications.value.length)
const contactInquiryCount = computed(() => contactInquiries.value.length)
const pendingTimesheets = computed(() => timesheets.value.filter((entry) => entry.status === 'SUBMITTED').length)
const bonusHours = computed(() =>
  timesheets.value
    .filter((entry) => entry.status === 'APPROVED')
    .reduce((total, entry) => total + Number(entry.extraHours || 0), 0),
)
const timesheetFilterEmployees = computed(() => {
  const options = new Map()
  for (const employee of employees.value) {
    options.set(employee.id, {
      id: employee.id,
      name: employee.fullName || `${employee.firstName || ''} ${employee.lastName || ''}`.trim(),
    })
  }
  for (const entry of timesheets.value) {
    if (entry.employeeId && !options.has(entry.employeeId)) {
      options.set(entry.employeeId, {
        id: entry.employeeId,
        name: entry.employeeName || `Employee ${entry.employeeId}`,
      })
    }
  }
  return [...options.values()].sort((left, right) => String(left.name).localeCompare(String(right.name)))
})
const folderTimesheets = computed(() => {
  const folder = timesheetFolders.find((item) => item.id === timesheetFolder.value) || timesheetFolders[0]
  return timesheets.value.filter((entry) => entry.status === folder.status)
})
const filteredTimesheets = computed(() => {
  const employeeId = timesheetFilters.value.employeeId
  const projectId = timesheetFilters.value.projectId
  const workDate = timesheetFilters.value.workDate || ''
  const weekDate = timesheetFilters.value.weekDate || ''
  const selectedWeek = weekDate ? weekStart(weekDate) : ''
  return folderTimesheets.value.filter((entry) => {
    if (employeeId && entry.employeeId !== employeeId) {
      return false
    }
    if (projectId && entry.projectId !== projectId) {
      return false
    }
    if (workDate && entry.workDate !== workDate) {
      return false
    }
    if (selectedWeek && weekStart(entry.workDate) !== selectedWeek) {
      return false
    }
    return true
  })
})
const folderEmptyMessage = computed(() => {
  if (timesheetFolder.value === 'approved') return 'Approved time cards will appear here.'
  if (timesheetFolder.value === 'rejected') return 'Rejected time cards will appear here.'
  return 'Submitted time cards will appear here for review.'
})
const hasTimesheetFilters = computed(() => {
  const filters = timesheetFilters.value
  return Boolean(filters.employeeId || filters.projectId || filters.workDate || filters.weekDate)
})

function emptyEmployeeForm() {
  return {
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    designation: '',
    password: '',
  }
}

function emptyProjectForm() {
  return {
    id: null,
    name: '',
    active: true,
  }
}

function emptyTimesheetForm() {
  return {
    id: null,
    employeeId: null,
    projectId: null,
    workDate: '',
    hours: '',
    comments: '',
    status: 'APPROVED',
    reviewNote: '',
  }
}

function emptyTimesheetFilters() {
  return {
    employeeId: null,
    projectId: null,
    workDate: '',
    weekDate: '',
  }
}

function clearTimesheetFilters() {
  timesheetFilters.value = emptyTimesheetFilters()
}

function folderForStatus(status) {
  if (status === 'APPROVED') return 'approved'
  if (status === 'REJECTED') return 'rejected'
  return 'review'
}

function timesheetFolderCount(folderId) {
  const folder = timesheetFolders.find((item) => item.id === folderId)
  return timesheets.value.filter((entry) => entry.status === folder?.status).length
}

function formatDateTime(value) {
  if (!value) return '-'
  return new Date(value).toLocaleString()
}

function formatClock(minutes) {
  const value = Number(minutes)
  const normalized = value === 1440 ? 0 : value
  const hour = Math.floor(normalized / 60)
  const mins = normalized % 60
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${String(mins).padStart(2, '0')} ${suffix}`
}

function formatShift(entry) {
  if (!entry || entry.startMinute == null || entry.endMinute == null) {
    return `${Number(entry?.hours || 0).toFixed(2)} hrs`
  }
  return `${formatClock(entry.startMinute)} – ${formatClock(entry.endMinute)} (${Number(entry.hours).toFixed(2)} hrs)`
}

function csvEscape(value) {
  const text = String(value ?? '')
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map(csvEscape).join(',')).join('\r\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}

function weekStart(dateValue) {
  const [year, month, day] = String(dateValue).split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const weekday = date.getDay()
  const offset = weekday === 0 ? -6 : 1 - weekday
  date.setDate(date.getDate() + offset)
  return formatIsoDate(date)
}

function weekEnd(weekStartValue) {
  const [year, month, day] = String(weekStartValue).split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + 6)
  return formatIsoDate(date)
}

function formatIsoDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function hoursValue(value) {
  return Number(value || 0).toFixed(2)
}

function exportDetailedReport() {
  notice.value = ''
  errorMessage.value = ''
  if (timesheets.value.length === 0) {
    errorMessage.value = 'No timesheet hours are available to export.'
    return
  }
  exportLoading.value = 'detailed'
  try {
    const rows = [
      [
        'Employee ID',
        'Employee',
        'Project',
        'Work date',
        'Week start',
        'Hours',
        'Regular hours',
        'Overtime',
        'Status',
        'Comments',
        'Submitted at',
        'Reviewed at',
        'Review note',
      ],
    ]
    const entries = [...timesheets.value].sort((left, right) => {
      const employeeCompare = String(left.employeeName || '').localeCompare(String(right.employeeName || ''))
      if (employeeCompare !== 0) return employeeCompare
      const dateCompare = String(left.workDate || '').localeCompare(String(right.workDate || ''))
      if (dateCompare !== 0) return dateCompare
      return String(left.projectName || '').localeCompare(String(right.projectName || ''))
    })
    for (const entry of entries) {
      rows.push([
        entry.employeeCode || '',
        entry.employeeName || '',
        entry.projectName || '',
        entry.workDate || '',
        entry.workDate ? weekStart(entry.workDate) : '',
        hoursValue(entry.hours),
        hoursValue(entry.regularHours),
        hoursValue(entry.extraHours),
        entry.status || '',
        entry.workDescription || '',
        entry.submittedAt || '',
        entry.reviewedAt || '',
        entry.reviewNote || '',
      ])
    }
    downloadCsv(`employee-hours-detailed-${formatIsoDate(new Date())}.csv`, rows)
    notice.value = 'Detailed hours report downloaded.'
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to export the detailed report.'
  } finally {
    exportLoading.value = ''
  }
}

function exportWeeklyPayroll() {
  notice.value = ''
  errorMessage.value = ''
  const approved = timesheets.value.filter((entry) => entry.status === 'APPROVED')
  if (approved.length === 0) {
    errorMessage.value = 'No approved hours are available for the weekly payroll export.'
    return
  }
  exportLoading.value = 'weekly'
  try {
    const weeks = new Map()
    for (const entry of approved) {
      const start = weekStart(entry.workDate)
      const key = `${entry.employeeId || entry.employeeName}:${start}`
      const current = weeks.get(key) || {
        employeeCode: entry.employeeCode || '',
        employeeName: entry.employeeName || '',
        weekStart: start,
        weekEnd: weekEnd(start),
        totalHours: 0,
        regularHours: 0,
        overtimeHours: 0,
      }
      current.totalHours += Number(entry.hours || 0)
      current.regularHours += Number(entry.regularHours || 0)
      current.overtimeHours += Number(entry.extraHours || 0)
      weeks.set(key, current)
    }
    const rows = [
      ['Employee ID', 'Employee', 'Week start', 'Week end', 'Total hours', 'Regular hours', 'Overtime'],
    ]
    const summaries = [...weeks.values()].sort((left, right) => {
      const weekCompare = String(right.weekStart).localeCompare(String(left.weekStart))
      if (weekCompare !== 0) return weekCompare
      return String(left.employeeName).localeCompare(String(right.employeeName))
    })
    for (const summary of summaries) {
      rows.push([
        summary.employeeCode,
        summary.employeeName,
        summary.weekStart,
        summary.weekEnd,
        hoursValue(summary.totalHours),
        hoursValue(summary.regularHours),
        hoursValue(summary.overtimeHours),
      ])
    }
    downloadCsv(`employee-hours-weekly-payroll-${formatIsoDate(new Date())}.csv`, rows)
    notice.value = 'Weekly payroll report downloaded.'
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to export the weekly payroll report.'
  } finally {
    exportLoading.value = ''
  }
}

function exportProjectHours() {
  notice.value = ''
  errorMessage.value = ''
  const approved = timesheets.value.filter((entry) => entry.status === 'APPROVED')
  if (approved.length === 0) {
    errorMessage.value = 'No approved hours are available for the project hours export.'
    return
  }
  exportLoading.value = 'project'
  try {
    const projectsByKey = new Map()
    const employeesByKey = new Map()
    for (const entry of approved) {
      const projectKey = String(entry.projectId || entry.projectName || '')
      const project = projectsByKey.get(projectKey) || {
        projectName: entry.projectName || '',
        totalHours: 0,
        regularHours: 0,
        overtimeHours: 0,
        employees: new Set(),
        firstDate: entry.workDate || '',
        lastDate: entry.workDate || '',
      }
      project.totalHours += Number(entry.hours || 0)
      project.regularHours += Number(entry.regularHours || 0)
      project.overtimeHours += Number(entry.extraHours || 0)
      project.employees.add(entry.employeeId || entry.employeeName)
      if (entry.workDate && (!project.firstDate || entry.workDate < project.firstDate)) {
        project.firstDate = entry.workDate
      }
      if (entry.workDate && (!project.lastDate || entry.workDate > project.lastDate)) {
        project.lastDate = entry.workDate
      }
      projectsByKey.set(projectKey, project)

      const employeeKey = `${projectKey}:${entry.employeeId || entry.employeeName}`
      const employee = employeesByKey.get(employeeKey) || {
        projectName: entry.projectName || '',
        employeeCode: entry.employeeCode || '',
        employeeName: entry.employeeName || '',
        totalHours: 0,
        regularHours: 0,
        overtimeHours: 0,
      }
      employee.totalHours += Number(entry.hours || 0)
      employee.regularHours += Number(entry.regularHours || 0)
      employee.overtimeHours += Number(entry.extraHours || 0)
      employeesByKey.set(employeeKey, employee)
    }

    const rows = [
      ['Project hours summary'],
      ['Project', 'Employees', 'Total hours', 'Regular hours', 'Overtime', 'First work date', 'Last work date'],
    ]
    const summaries = [...projectsByKey.values()].sort((left, right) =>
      String(left.projectName).localeCompare(String(right.projectName)),
    )
    for (const summary of summaries) {
      rows.push([
        summary.projectName,
        String(summary.employees.size),
        hoursValue(summary.totalHours),
        hoursValue(summary.regularHours),
        hoursValue(summary.overtimeHours),
        summary.firstDate,
        summary.lastDate,
      ])
    }
    rows.push([])
    rows.push(['Employee hours by project'])
    rows.push(['Project', 'Employee ID', 'Employee', 'Total hours', 'Regular hours', 'Overtime'])
    const employeeRows = [...employeesByKey.values()].sort((left, right) => {
      const projectCompare = String(left.projectName).localeCompare(String(right.projectName))
      if (projectCompare !== 0) return projectCompare
      return String(left.employeeName).localeCompare(String(right.employeeName))
    })
    for (const employee of employeeRows) {
      rows.push([
        employee.projectName,
        employee.employeeCode,
        employee.employeeName,
        hoursValue(employee.totalHours),
        hoursValue(employee.regularHours),
        hoursValue(employee.overtimeHours),
      ])
    }
    downloadCsv(`project-hours-${formatIsoDate(new Date())}.csv`, rows)
    notice.value = 'Project hours report downloaded.'
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to export the project hours report.'
  } finally {
    exportLoading.value = ''
  }
}

async function loadDashboard() {
  loading.value = true
  errorMessage.value = ''

  try {
    const [internalUsers, hrApplications, hrContactInquiries, workforce, projectList, timesheetList] = await Promise.all([
      fetchAdminUsers(),
      fetchHrApplications(),
      fetchHrContactInquiries(),
      fetchAdminEmployees(),
      fetchAdminProjects(),
      fetchAdminTimesheets(),
    ])
    users.value = internalUsers
    applications.value = hrApplications
    contactInquiries.value = hrContactInquiries
    employees.value = workforce
    projects.value = projectList
    timesheets.value = timesheetList
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to load admin dashboard.'
  } finally {
    loading.value = false
  }
}

function getApplicationFiles(application) {
  if (Array.isArray(application.files) && application.files.length > 0) {
    return application.files
  }

  if (application.resumeFileName) {
    return [
      {
        id: null,
        category: 'resume',
        fileName: application.resumeFileName,
      },
    ]
  }

  return []
}

async function onDownloadFile(application, file) {
  const loadingKey = `${application.id}:${file.id ?? 'legacy-resume'}`
  downloadLoadingKey.value = loadingKey
  try {
    const downloadResult = file.id
      ? await downloadApplicationFile(application.id, file.id)
      : await downloadResume(application.id)
    const { blob, filename } = downloadResult
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = filename || file.fileName || `${application.applicationRef}-document`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(objectUrl)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to download file.'
  } finally {
    downloadLoadingKey.value = ''
  }
}

function statusColor(status) {
  if (status === 'APPROVED') return 'success'
  if (status === 'REJECTED') return 'error'
  return 'warning'
}

function splitName(employee) {
  const firstName = (employee.firstName || '').trim()
  const lastName = (employee.lastName || '').trim()
  if (firstName || lastName) {
    return { firstName, lastName }
  }
  const parts = String(employee.fullName || '').trim().split(/\s+/).filter(Boolean)
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
  }
}

function editEmployee(employee) {
  const names = splitName(employee)
  employeeForm.value = {
    id: employee.id,
    firstName: names.firstName,
    lastName: names.lastName,
    email: employee.email || '',
    designation: employee.designation || '',
    password: '',
  }
  adminTab.value = 'employees'
}

function resetEmployeeForm() {
  employeeForm.value = emptyEmployeeForm()
}

function editProject(project) {
  projectForm.value = {
    id: project.id,
    name: project.name,
    active: project.active,
  }
  adminTab.value = 'projects'
}

function resetProjectForm() {
  projectForm.value = emptyProjectForm()
}

function resetTimesheetForm() {
  timesheetForm.value = emptyTimesheetForm()
}

function openCreateTimesheet() {
  resetTimesheetForm()
  timesheetDialog.value = true
}

function editTimesheet(entry) {
  timesheetForm.value = {
    id: entry.id,
    employeeId: entry.employeeId,
    projectId: entry.projectId,
    workDate: entry.workDate || '',
    hours: entry.hours == null ? '' : String(entry.hours),
    comments: entry.workDescription || '',
    status: entry.status || 'APPROVED',
    reviewNote: entry.reviewNote || '',
  }
  timesheetDialog.value = true
}

function askDelete(kind, item) {
  deleteTarget.value = { kind, item }
  deleteDialog.value = true
}

async function onSaveEmployee() {
  notice.value = ''
  errorMessage.value = ''
  if (!employeeForm.value.firstName.trim() || !employeeForm.value.lastName.trim()) {
    errorMessage.value = 'Enter the employee first name and last name.'
    return
  }
  if (!employeeForm.value.email.trim() || !employeeForm.value.designation.trim()) {
    errorMessage.value = 'Enter the employee email and designation.'
    return
  }
  if (!employeeForm.value.id && employeeForm.value.password.trim().length < 8) {
    errorMessage.value = 'A temporary password must be at least 8 characters.'
    return
  }
  employeeSaving.value = true
  try {
    await saveAdminEmployee(
      {
        firstName: employeeForm.value.firstName.trim(),
        lastName: employeeForm.value.lastName.trim(),
        email: employeeForm.value.email.trim(),
        designation: employeeForm.value.designation.trim(),
        password: employeeForm.value.password,
      },
      employeeForm.value.id,
    )
    notice.value = employeeForm.value.id ? 'Employee details updated.' : 'Employee account created.'
    resetEmployeeForm()
    await loadDashboard()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to save the employee.'
  } finally {
    employeeSaving.value = false
  }
}

async function onSaveProject() {
  notice.value = ''
  errorMessage.value = ''
  if (!projectForm.value.name.trim()) {
    errorMessage.value = 'Enter the entity name.'
    return
  }
  projectSaving.value = true
  try {
    await saveAdminProject(
      {
        name: projectForm.value.name.trim(),
        active: projectForm.value.active,
      },
      projectForm.value.id,
    )
    notice.value = projectForm.value.id ? 'Project updated.' : 'Project created.'
    resetProjectForm()
    await loadDashboard()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to save the project.'
  } finally {
    projectSaving.value = false
  }
}

async function onSaveTimesheet() {
  notice.value = ''
  errorMessage.value = ''
  if (!timesheetForm.value.employeeId || !timesheetForm.value.projectId) {
    errorMessage.value = 'Select an employee and a project.'
    return
  }
  if (!timesheetForm.value.workDate) {
    errorMessage.value = 'Enter the work date.'
    return
  }
  const hours = Number(timesheetForm.value.hours)
  if (!Number.isFinite(hours) || hours < 0.25 || hours > 24) {
    errorMessage.value = 'Enter working hours between 0.25 and 24.'
    return
  }
  if (!timesheetForm.value.comments.trim()) {
    errorMessage.value = 'Enter comments for the time card.'
    return
  }
  timesheetSaving.value = true
  try {
    await saveAdminTimesheet(
      {
        employeeId: timesheetForm.value.employeeId,
        projectId: timesheetForm.value.projectId,
        workDate: timesheetForm.value.workDate,
        hours,
        workDescription: timesheetForm.value.comments.trim(),
        status: timesheetForm.value.status,
        reviewNote: timesheetForm.value.reviewNote.trim(),
      },
      timesheetForm.value.id,
    )
    notice.value = timesheetForm.value.id ? 'Time card updated.' : 'Time card created.'
    timesheetFolder.value = folderForStatus(timesheetForm.value.status)
    timesheetDialog.value = false
    resetTimesheetForm()
    await loadDashboard()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to save the time card.'
  } finally {
    timesheetSaving.value = false
  }
}

async function onConfirmDelete() {
  if (!deleteTarget.value) return
  notice.value = ''
  errorMessage.value = ''
  const { kind, item } = deleteTarget.value
  if (kind === 'project') {
    projectDeleting.value = true
  } else if (kind === 'employee') {
    employeeDeleting.value = true
  } else {
    timesheetDeleting.value = true
  }
  try {
    if (kind === 'project') {
      await deleteAdminProject(item.id)
      notice.value = 'Project deleted.'
      if (projectForm.value.id === item.id) {
        resetProjectForm()
      }
    } else if (kind === 'employee') {
      await deleteAdminEmployee(item.id)
      notice.value = 'Employee login deleted.'
      if (employeeForm.value.id === item.id) {
        resetEmployeeForm()
      }
    } else {
      await deleteAdminTimesheet(item.id)
      notice.value = 'Time card deleted.'
    }
    deleteDialog.value = false
    deleteTarget.value = null
    await loadDashboard()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to delete that record.'
  } finally {
    projectDeleting.value = false
    employeeDeleting.value = false
    timesheetDeleting.value = false
  }
}

function openReview(entry) {
  reviewTarget.value = entry
  reviewNote.value = ''
  reviewDialog.value = true
}

async function onReview(decision) {
  if (!reviewTarget.value) return
  if (decision === 'REJECTED' && !reviewNote.value.trim()) {
    errorMessage.value = 'Add a note when rejecting a timesheet.'
    return
  }
  reviewSaving.value = true
  errorMessage.value = ''
  try {
    await reviewAdminTimesheet(reviewTarget.value.id, {
      decision,
      note: reviewNote.value.trim(),
    })
    notice.value = decision === 'APPROVED' ? 'Timesheet approved.' : 'Timesheet rejected.'
    timesheetFolder.value = folderForStatus(decision)
    reviewDialog.value = false
    await loadDashboard()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to review the timesheet.'
  } finally {
    reviewSaving.value = false
  }
}

onMounted(async () => {
  resetEmployeeForm()
  resetProjectForm()
  resetTimesheetForm()
  clearTimesheetFilters()
  await loadDashboard()
  resetEmployeeForm()
  resetProjectForm()
  resetTimesheetForm()
  clearTimesheetFilters()
})
</script>

<template>
  <PortalShell v-model:section="adminTab" eyebrow="Admin Portal" :items="adminNav">
  <v-container class="page-shell">
    <v-alert v-if="errorMessage" class="mt-2" type="error" variant="tonal" border="start">
      {{ errorMessage }}
    </v-alert>
    <v-alert v-if="notice" class="mt-2" type="success" variant="tonal" border="start">
      {{ notice }}
    </v-alert>

    <v-card v-if="loading" class="glass-card pa-8 mt-6 text-center">
      <v-progress-circular color="primary" indeterminate />
      <p class="page-copy mt-4">Loading admin dashboard...</p>
    </v-card>

    <template v-else>
      <v-window v-model="adminTab">
        <v-window-item value="operations">
    <section class="d-flex justify-space-between align-start flex-wrap ga-4">
      <div>
        <p class="section-kicker">Admin Dashboard</p>
        <h1 class="page-title">Full Access Control Center</h1>
        <p class="page-copy">
          Manage employees and projects, review timesheets, and monitor applications and contact inquiries.
        </p>
      </div>
      <div class="d-flex ga-2 flex-wrap">
        <v-btn color="primary" variant="tonal" @click="loadDashboard">Refresh</v-btn>
        <v-btn color="secondary" variant="tonal" to="/portal/hr">Open HR Dashboard</v-btn>
      </div>
    </section>

    <v-row class="mt-2" dense>
      <v-col cols="12" md="3">
        <v-card class="glass-card pa-5">
          <p class="mini-kicker">Current Login</p>
          <p class="metric mt-2">{{ adminUser?.fullName || adminUser?.username }}</p>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card class="glass-card pa-5">
          <p class="mini-kicker">Internal Users</p>
          <p class="metric mt-2">{{ userCount }}</p>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card class="glass-card pa-5">
          <p class="mini-kicker">Applications</p>
          <p class="metric mt-2">{{ applicationCount }}</p>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card class="glass-card pa-5">
          <p class="mini-kicker">Contact Inquiries</p>
          <p class="metric mt-2">{{ contactInquiryCount }}</p>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="glass-card pa-5">
          <p class="mini-kicker">Pending Timesheets</p>
          <p class="metric mt-2">{{ pendingTimesheets }}</p>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="glass-card pa-5">
          <p class="mini-kicker">Overtime</p>
          <p class="metric mt-2">{{ bonusHours.toFixed(2) }} hrs</p>
        </v-card>
      </v-col>
    </v-row>

      <v-card class="glass-card pa-6 mt-6">
        <p class="mini-kicker mb-3">Portal Users</p>
        <v-table class="transparent-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Roles</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>{{ user.fullName }} ({{ user.username }})</td>
              <td>{{ user.email }}</td>
              <td>{{ user.roles.join(', ') }}</td>
              <td>{{ formatDateTime(user.createdAt) }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <v-card class="glass-card pa-6 mt-6">
        <p class="mini-kicker mb-3">Latest Applications</p>
        <v-table class="transparent-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Job Role</th>
              <th>Applied On</th>
              <th>Files</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="application in applications.slice(0, 8)" :key="application.id">
              <td>{{ application.firstName }} {{ application.lastName }}</td>
              <td>{{ application.jobRole }}</td>
              <td>{{ formatDateTime(application.createdAt) }}</td>
              <td>
                <div class="d-flex flex-wrap ga-2">
                  <v-btn
                    v-for="file in getApplicationFiles(application)"
                    :key="`${application.id}-${file.id || file.fileName}`"
                    :loading="downloadLoadingKey === `${application.id}:${file.id ?? 'legacy-resume'}`"
                    color="primary"
                    density="comfortable"
                    size="small"
                    variant="tonal"
                    @click="onDownloadFile(application, file)"
                  >
                    {{ file.category === 'resume' ? 'Resume' : file.fileName }}
                  </v-btn>
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <v-card class="glass-card pa-6 mt-6">
        <p class="mini-kicker mb-3">Latest Contact Inquiries</p>
        <v-table class="transparent-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Name</th>
              <th>Inquiry Type</th>
              <th>Email / Phone</th>
              <th>Company</th>
              <th>Message</th>
              <th>Submitted On</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="inquiry in contactInquiries.slice(0, 8)" :key="inquiry.id">
              <td>{{ inquiry.inquiryRef }}</td>
              <td>{{ inquiry.name }}</td>
              <td>{{ inquiry.inquiryType }}</td>
              <td>{{ inquiry.email }}<br />{{ inquiry.phone }}</td>
              <td>{{ inquiry.company || '-' }}</td>
              <td class="message-cell">{{ inquiry.message }}</td>
              <td>{{ formatDateTime(inquiry.createdAt) }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
        </v-window-item>

        <v-window-item value="employees">
          <v-row class="mt-4" dense>
            <v-col cols="12" lg="5">
              <v-card class="glass-card pa-6">
                <p class="mini-kicker">{{ employeeForm.id ? 'Update employee' : 'Create employee' }}</p>
                <v-form class="mt-4" autocomplete="off" @submit.prevent="onSaveEmployee">
                  <v-text-field
                    v-model="employeeForm.firstName"
                    class="mb-3"
                    label="First name"
                    name="employee-first-name"
                    autocomplete="off"
                  />
                  <v-text-field
                    v-model="employeeForm.lastName"
                    class="mb-3"
                    label="Last name"
                    name="employee-last-name"
                    autocomplete="off"
                  />
                  <v-text-field
                    v-model="employeeForm.email"
                    class="mb-3"
                    label="Email id"
                    type="email"
                    name="employee-email-id"
                    autocomplete="off"
                  />
                  <v-text-field
                    v-model="employeeForm.designation"
                    class="mb-3"
                    label="Designation"
                    name="employee-designation"
                    autocomplete="off"
                  />
                  <v-text-field
                    v-model="employeeForm.password"
                    class="mb-4"
                    :label="employeeForm.id ? 'Temporary password (optional)' : 'Temporary password'"
                    type="password"
                    name="employee-temporary-password"
                    autocomplete="new-password"
                  />
                  <div class="d-flex ga-2 flex-wrap">
                    <v-btn :loading="employeeSaving" color="primary" type="submit">
                      {{ employeeForm.id ? 'Update employee' : 'Create employee' }}
                    </v-btn>
                    <v-btn v-if="employeeForm.id" variant="text" @click="resetEmployeeForm">Cancel</v-btn>
                  </div>
                </v-form>
              </v-card>
            </v-col>
            <v-col cols="12" lg="7">
              <v-card class="glass-card pa-6">
                <p class="mini-kicker mb-3">Employee accounts</p>
                <p v-if="employees.length === 0" class="page-copy">No employee accounts have been created yet.</p>
                <div v-else class="table-scroll">
                  <v-table class="transparent-table">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Designation</th>
                        <th>Email id</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="employee in employees" :key="employee.id">
                        <td>
                          {{ employee.fullName }}<br />
                          <span class="meta-label">{{ employee.email }}</span>
                        </td>
                        <td>{{ employee.designation || '-' }}</td>
                        <td>{{ employee.email }}</td>
                        <td>
                          <div class="review-actions">
                            <v-btn size="small" variant="tonal" @click="editEmployee(employee)">Edit</v-btn>
                            <v-btn size="small" color="error" variant="tonal" @click="askDelete('employee', employee)">Delete</v-btn>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </v-table>
                </div>
              </v-card>
            </v-col>
          </v-row>
        </v-window-item>

        <v-window-item value="projects">
          <v-row class="mt-4" dense>
            <v-col cols="12" md="5">
              <v-card class="glass-card pa-6">
                <p class="mini-kicker">{{ projectForm.id ? 'Update project' : 'Create project' }}</p>
                <v-form class="mt-4" autocomplete="off" @submit.prevent="onSaveProject">
                  <v-text-field
                    v-model="projectForm.name"
                    class="mb-3"
                    label="Entity name"
                    name="entity-name"
                    autocomplete="off"
                  />
                  <v-switch v-model="projectForm.active" color="primary" label="Active" inset />
                  <div class="d-flex ga-2 flex-wrap">
                    <v-btn :loading="projectSaving" color="primary" type="submit">
                      {{ projectForm.id ? 'Update project' : 'Create project' }}
                    </v-btn>
                    <v-btn v-if="projectForm.id" variant="text" @click="resetProjectForm">Cancel</v-btn>
                  </div>
                </v-form>
              </v-card>
            </v-col>
            <v-col cols="12" md="7">
              <v-card class="glass-card pa-6">
                <p class="mini-kicker mb-3">Projects</p>
                <p v-if="projects.length === 0" class="page-copy">Create an entity before employees submit time.</p>
                <div v-else class="table-scroll">
                  <v-table class="transparent-table">
                    <thead>
                      <tr>
                        <th>Entity name</th>
                        <th>Status</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="project in projects" :key="project.id">
                        <td>{{ project.name }}</td>
                        <td>{{ project.active ? 'Active' : 'Inactive' }}</td>
                        <td>
                          <div class="review-actions">
                            <v-btn size="small" variant="tonal" @click="editProject(project)">Edit</v-btn>
                            <v-btn size="small" color="error" variant="tonal" @click="askDelete('project', project)">Delete</v-btn>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </v-table>
                </div>
              </v-card>
            </v-col>
          </v-row>
        </v-window-item>

        <v-window-item value="timesheets">
          <v-card class="glass-card pa-6 mt-4">
            <p class="mini-kicker">Export hours</p>
            <p class="page-copy">
              Download a detailed audit report of hours by employee and project, a weekly payroll report of approved hours, or a project hours report for expenses, billing, and estimating.
            </p>
            <div class="export-actions mt-4">
              <v-btn
                color="primary"
                variant="tonal"
                :loading="exportLoading === 'detailed'"
                @click="exportDetailedReport"
              >
                Export detailed report
              </v-btn>
              <v-btn
                color="secondary"
                variant="tonal"
                :loading="exportLoading === 'weekly'"
                @click="exportWeeklyPayroll"
              >
                Export weekly payroll
              </v-btn>
              <v-btn
                color="primary"
                variant="tonal"
                :loading="exportLoading === 'project'"
                @click="exportProjectHours"
              >
                Export project hours
              </v-btn>
            </div>
          </v-card>
          <v-card class="glass-card pa-6 mt-4">
            <div class="d-flex justify-space-between align-center flex-wrap ga-3 mb-3">
              <p class="mini-kicker">Employee timesheets</p>
              <v-btn color="primary" variant="tonal" @click="openCreateTimesheet">Create time card</v-btn>
            </div>
            <div class="timesheet-folders mb-4">
              <v-btn
                v-for="folder in timesheetFolders"
                :key="folder.id"
                :color="timesheetFolder === folder.id ? 'primary' : undefined"
                :variant="timesheetFolder === folder.id ? 'flat' : 'tonal'"
                @click="timesheetFolder = folder.id"
              >
                {{ folder.label }} ({{ timesheetFolderCount(folder.id) }})
              </v-btn>
            </div>
            <div class="timesheet-filters mt-2 mb-4">
              <v-select
                v-model="timesheetFilters.employeeId"
                :items="timesheetFilterEmployees"
                item-title="name"
                item-value="id"
                label="Employee name"
                name="timesheet-filter-employee"
                hide-details
                clearable
              />
              <v-select
                v-model="timesheetFilters.projectId"
                :items="projects"
                item-title="name"
                item-value="id"
                label="Project"
                name="timesheet-filter-project"
                hide-details
                clearable
              />
              <v-text-field
                v-model="timesheetFilters.workDate"
                label="Date"
                type="date"
                name="timesheet-filter-date"
                hide-details
                clearable
              />
              <v-text-field
                v-model="timesheetFilters.weekDate"
                label="Week"
                type="date"
                name="timesheet-filter-week"
                hide-details
                clearable
              />
              <v-btn
                variant="tonal"
                :disabled="!hasTimesheetFilters"
                @click="clearTimesheetFilters"
              >
                Clear filters
              </v-btn>
            </div>
            <p v-if="folderTimesheets.length === 0" class="page-copy">{{ folderEmptyMessage }}</p>
            <p v-else-if="filteredTimesheets.length === 0" class="page-copy">No time cards match these filters.</p>
            <p v-else class="page-copy mb-3">
              Showing {{ filteredTimesheets.length }} of {{ folderTimesheets.length }} time cards.
              <span v-if="timesheetFilters.weekDate">
                Week {{ weekStart(timesheetFilters.weekDate) }} to {{ weekEnd(weekStart(timesheetFilters.weekDate)) }}.
              </span>
            </p>
            <div v-if="filteredTimesheets.length > 0" class="table-scroll">
              <v-table class="transparent-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Project</th>
                    <th>Date</th>
                    <th>Time worked</th>
                    <th>Regular hours</th>
                    <th>Overtime</th>
                    <th>Work status</th>
                    <th>Review</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="entry in filteredTimesheets" :key="entry.id">
                    <td>{{ entry.employeeName }}<br /><span class="meta-label">{{ entry.employeeCode || '-' }}</span></td>
                    <td>{{ entry.projectName }}</td>
                    <td>{{ entry.workDate }}</td>
                    <td>{{ formatShift(entry) }}</td>
                    <td>{{ Number(entry.regularHours || 0).toFixed(2) }} hrs</td>
                    <td>{{ Number(entry.extraHours || 0).toFixed(2) }} hrs</td>
                    <td class="message-cell">{{ entry.workDescription }}</td>
                    <td class="review-cell">
                      <div class="review-actions">
                        <v-chip :color="statusColor(entry.status)" size="small" variant="tonal">{{ entry.status }}</v-chip>
                        <v-btn
                          v-if="entry.status === 'SUBMITTED'"
                          size="small"
                          color="primary"
                          variant="tonal"
                          @click="openReview(entry)"
                        >
                          Review
                        </v-btn>
                        <v-btn size="small" variant="tonal" @click="editTimesheet(entry)">Edit</v-btn>
                        <v-btn size="small" color="error" variant="tonal" @click="askDelete('timesheet', entry)">Delete</v-btn>
                      </div>
                      <p v-if="entry.reviewNote" class="meta-label mt-2">{{ entry.reviewNote }}</p>
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </div>
          </v-card>
        </v-window-item>
      </v-window>

      <v-dialog v-model="timesheetDialog" max-width="640">
        <v-card class="review-dialog pa-6">
          <p class="mini-kicker">{{ timesheetForm.id ? 'Edit time card' : 'Create time card' }}</p>
          <p class="page-copy">
            Enter hours for any employee and project. Admin time cards can be saved as submitted, approved, or rejected.
          </p>
          <v-form class="mt-4" autocomplete="off" @submit.prevent="onSaveTimesheet">
            <v-select
              v-model="timesheetForm.employeeId"
              class="mb-3"
              :items="employees"
              item-title="fullName"
              item-value="id"
              label="Employee"
              name="admin-timesheet-employee"
            />
            <v-select
              v-model="timesheetForm.projectId"
              class="mb-3"
              :items="projects"
              item-title="name"
              item-value="id"
              label="Project"
              name="admin-timesheet-project"
            />
            <v-text-field
              v-model="timesheetForm.workDate"
              class="mb-3"
              label="Work date"
              type="date"
              name="admin-timesheet-date"
            />
            <v-text-field
              v-model="timesheetForm.hours"
              class="mb-3"
              label="Working hours"
              type="number"
              min="0.25"
              max="24"
              step="0.25"
              name="admin-timesheet-hours"
            />
            <v-textarea
              v-model="timesheetForm.comments"
              class="mb-3"
              label="Comments"
              rows="3"
              name="admin-timesheet-comments"
            />
            <v-select
              v-model="timesheetForm.status"
              class="mb-3"
              :items="['SUBMITTED', 'APPROVED', 'REJECTED']"
              label="Status"
              name="admin-timesheet-status"
            />
            <v-textarea
              v-model="timesheetForm.reviewNote"
              class="mb-4"
              label="Review note"
              rows="2"
              name="admin-timesheet-review-note"
            />
            <div class="d-flex ga-2 flex-wrap">
              <v-btn :loading="timesheetSaving" color="primary" type="submit">
                {{ timesheetForm.id ? 'Update time card' : 'Create time card' }}
              </v-btn>
              <v-btn variant="text" @click="timesheetDialog = false">Cancel</v-btn>
            </div>
          </v-form>
        </v-card>
      </v-dialog>

      <v-dialog v-model="deleteDialog" max-width="520">
        <v-card class="review-dialog pa-6">
          <p class="mini-kicker">Confirm delete</p>
          <p class="page-copy">
            <template v-if="deleteTarget?.kind === 'project'">
              Delete project {{ deleteTarget?.item?.name }}? Time cards for this project must be deleted first.
            </template>
            <template v-else-if="deleteTarget?.kind === 'employee'">
              Delete the employee login for {{ deleteTarget?.item?.fullName }}? This removes their portal access and any time cards for this employee.
            </template>
            <template v-else>
              Delete the time card for {{ deleteTarget?.item?.employeeName }} on {{ deleteTarget?.item?.projectName }} dated {{ deleteTarget?.item?.workDate }}?
            </template>
          </p>
          <div class="d-flex ga-2 flex-wrap mt-4">
            <v-btn
              :loading="projectDeleting || employeeDeleting || timesheetDeleting"
              color="error"
              @click="onConfirmDelete"
            >
              Delete
            </v-btn>
            <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          </div>
        </v-card>
      </v-dialog>

      <v-dialog v-model="reviewDialog" max-width="640">
        <v-card class="review-dialog pa-6">
          <p class="mini-kicker">Review timesheet</p>
          <p class="page-copy">
            {{ reviewTarget?.employeeName }} · {{ reviewTarget?.projectName }} · {{ reviewTarget?.workDate }}
          </p>
          <div class="work-details mt-4">
            <p class="meta-label">Time worked</p>
            <p class="meta-value">{{ formatShift(reviewTarget) }}</p>
            <p class="meta-label mt-3">Regular hours</p>
            <p class="meta-value">{{ Number(reviewTarget?.regularHours || 0).toFixed(2) }} hrs</p>
            <p class="meta-label mt-3">Overtime</p>
            <p class="meta-value">{{ Number(reviewTarget?.extraHours || 0).toFixed(2) }} hrs</p>
            <p class="meta-label mt-3">Work details</p>
            <p class="work-copy">{{ reviewTarget?.workDescription || 'No work description was submitted.' }}</p>
          </div>
          <v-textarea v-model="reviewNote" class="mt-4" label="Review note" rows="3" />
          <div class="d-flex ga-2 flex-wrap">
            <v-btn :loading="reviewSaving" color="success" @click="onReview('APPROVED')">Approve</v-btn>
            <v-btn :loading="reviewSaving" color="error" variant="tonal" @click="onReview('REJECTED')">Reject</v-btn>
            <v-btn variant="text" @click="reviewDialog = false">Cancel</v-btn>
          </div>
        </v-card>
      </v-dialog>
    </template>
  </v-container>
  </PortalShell>
</template>

<style scoped>
.page-shell {
  position: relative;
  z-index: 1;
  padding-top: 44px;
  padding-bottom: 44px;
}

.section-kicker,
.mini-kicker {
  margin: 0;
  color: var(--text-kicker);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.72rem;
  font-weight: 700;
}

.page-title {
  margin: 10px 0 0;
  color: var(--text-title);
  line-height: 1.2;
  font-size: clamp(1.8rem, 3.2vw, 2.6rem);
}

.page-copy {
  margin: 14px 0 0;
  color: var(--text-copy);
  line-height: 1.7;
}

.glass-card {
  background: var(--surface-card-bg);
  border: 1px solid var(--surface-card-border);
}

.metric {
  margin: 0;
  color: var(--text-title);
  font-size: 1.7rem;
  font-weight: 600;
}

.transparent-table {
  background: transparent;
}

.table-scroll {
  overflow-x: auto;
}

.transparent-table :deep(th),
.transparent-table :deep(td) {
  color: var(--text-card-copy);
  vertical-align: top;
}

.review-cell {
  vertical-align: middle;
}

.review-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.export-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.timesheet-folders {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.timesheet-filters {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr)) auto;
  gap: 12px;
  align-items: center;
}

@media (max-width: 960px) {
  .timesheet-filters {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 600px) {
  .timesheet-filters {
    grid-template-columns: 1fr;
  }
}

.review-dialog {
  background: var(--dialog-bg) !important;
  border: 1px solid var(--dialog-border);
  color: var(--text-card-copy);
}

.meta-label {
  color: var(--text-kicker);
  font-size: 0.75rem;
}

.meta-value {
  margin: 4px 0 0;
  color: var(--text-card-title);
  font-weight: 700;
}

.work-details {
  padding: 14px 16px;
  border: 1px solid var(--dialog-border);
  border-radius: 16px;
  background: var(--dialog-panel-bg);
}

.work-copy {
  margin: 6px 0 0;
  color: var(--text-card-copy);
  line-height: 1.6;
  white-space: pre-line;
}

.message-cell {
  max-width: 340px;
  white-space: pre-line;
}
</style>
