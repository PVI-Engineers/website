<script setup>
import { computed, onMounted, ref } from 'vue'
import PortalShell from '../components/PortalShell.vue'
import {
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
const projectSaving = ref(false)
const reviewSaving = ref(false)
const notice = ref('')
const employeeForm = ref(emptyEmployeeForm())
const projectForm = ref(emptyProjectForm())
const reviewDialog = ref(false)
const reviewTarget = ref(null)
const reviewNote = ref('')

const userCount = computed(() => users.value.length)
const applicationCount = computed(() => applications.value.length)
const contactInquiryCount = computed(() => contactInquiries.value.length)
const pendingTimesheets = computed(() => timesheets.value.filter((entry) => entry.status === 'SUBMITTED').length)
const bonusHours = computed(() =>
  timesheets.value
    .filter((entry) => entry.status === 'APPROVED')
    .reduce((total, entry) => total + Number(entry.extraHours || 0), 0),
)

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
  await loadDashboard()
  resetEmployeeForm()
  resetProjectForm()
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
          <p class="mini-kicker">Bonus hours</p>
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
                        <td><v-btn size="small" variant="tonal" @click="editEmployee(employee)">Edit</v-btn></td>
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
                        <td><v-btn size="small" variant="tonal" @click="editProject(project)">Edit</v-btn></td>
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
            <p class="mini-kicker mb-3">Employee timesheets</p>
            <p v-if="timesheets.length === 0" class="page-copy">Submitted timesheets will appear here for approval.</p>
            <div v-else class="table-scroll">
              <v-table class="transparent-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Project</th>
                    <th>Date</th>
                    <th>Time worked</th>
                    <th>Regular hours</th>
                    <th>Extra hours</th>
                    <th>Work status</th>
                    <th>Review</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="entry in timesheets" :key="entry.id">
                    <td>{{ entry.employeeName }}<br /><span class="meta-label">{{ entry.employeeCode || '-' }}</span></td>
                    <td>{{ entry.projectName }}</td>
                    <td>{{ entry.workDate }}</td>
                    <td>{{ formatShift(entry) }}</td>
                    <td>{{ Number(entry.regularHours || 0).toFixed(2) }} hrs</td>
                    <td>{{ Number(entry.extraHours || 0).toFixed(2) }} hrs</td>
                    <td class="message-cell">{{ entry.workDescription }}</td>
                    <td>
                      <v-chip :color="statusColor(entry.status)" size="small" variant="tonal">{{ entry.status }}</v-chip>
                      <p v-if="entry.reviewNote" class="meta-label mt-2">{{ entry.reviewNote }}</p>
                      <v-btn
                        v-if="entry.status === 'SUBMITTED'"
                        class="mt-2"
                        size="small"
                        color="primary"
                        variant="tonal"
                        @click="openReview(entry)"
                      >
                        Review
                      </v-btn>
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </div>
          </v-card>
        </v-window-item>
      </v-window>

      <v-dialog v-model="reviewDialog" max-width="640">
        <v-card class="glass-card pa-6">
          <p class="mini-kicker">Review timesheet</p>
          <p class="page-copy">
            {{ reviewTarget?.employeeName }} · {{ reviewTarget?.projectName }} · {{ reviewTarget?.workDate }}
          </p>
          <div class="work-details mt-4">
            <p class="meta-label">Time worked</p>
            <p class="meta-value">{{ formatShift(reviewTarget) }}</p>
            <p class="meta-label mt-3">Regular hours</p>
            <p class="meta-value">{{ Number(reviewTarget?.regularHours || 0).toFixed(2) }} hrs</p>
            <p class="meta-label mt-3">Extra hours for bonus</p>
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
  border: 1px solid var(--surface-card-border);
  border-radius: 16px;
  background: transparent;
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
