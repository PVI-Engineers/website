<script setup>
import { computed, onMounted, ref } from 'vue'
import PortalShell from '../components/PortalShell.vue'
import {
  changePortalPassword,
  fetchEmployeeDashboard,
  submitEmployeeTimesheet,
  updateEmployeeProfile,
} from '../services/portalApi'

const loading = ref(true)
const saving = ref(false)
const profileSaving = ref(false)
const passwordSaving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const dashboard = ref(null)
const section = ref('dashboard')
const phone = ref('')
const passwordForm = ref({ currentPassword: '', newPassword: '', confirmPassword: '' })
const form = ref(emptyRow())
const extraEntries = ref([])
const addDialog = ref(false)
const addForm = ref(emptyRow())
const addError = ref('')

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'mdi-view-dashboard-outline' },
  { id: 'profile', label: 'My profile', icon: 'mdi-account-outline' },
  { id: 'projects', label: 'Projects', icon: 'mdi-folder-outline' },
  { id: 'timesheet', label: 'Submit time', icon: 'mdi-clock-outline' },
  { id: 'history', label: 'Timesheets', icon: 'mdi-format-list-bulleted' },
]

const projects = computed(() => dashboard.value?.projects || [])
const timesheets = computed(() => dashboard.value?.timesheets || [])
const summary = computed(() => dashboard.value?.summary || {})
const profile = computed(() => dashboard.value?.profile || {})
const today = new Date().toISOString().slice(0, 10)

function emptyRow() {
  return {
    projectId: null,
    workDate: '',
    hours: '',
    comments: '',
  }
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
  if (entry?.startMinute == null || entry?.endMinute == null) {
    return hoursLabel(entry?.hours)
  }
  return `${formatClock(entry.startMinute)} – ${formatClock(entry.endMinute)} (${hoursLabel(entry.hours)})`
}

function display(value) {
  return value ? value : 'Not assigned'
}

function formatDate(value) {
  if (!value) return '-'
  const [year, month, day] = String(value).split('-')
  if (!year || !month || !day) return value
  return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString()
}

function formatDateTime(value) {
  if (!value) return '-'
  return new Date(value).toLocaleString()
}

function hoursLabel(value) {
  const amount = Number(value || 0)
  return `${amount.toFixed(2)} hrs`
}

function weekStart(dateValue) {
  if (!dateValue) return weekStart(today)
  const [year, month, day] = String(dateValue).split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const weekday = date.getDay()
  const offset = weekday === 0 ? -6 : 1 - weekday
  date.setDate(date.getDate() + offset)
  const startYear = date.getFullYear()
  const startMonth = String(date.getMonth() + 1).padStart(2, '0')
  const startDay = String(date.getDate()).padStart(2, '0')
  return `${startYear}-${startMonth}-${startDay}`
}

const currentWeekHours = computed(() => {
  const start = weekStart(form.value.workDate || extraEntries.value[0]?.workDate || today)
  let total = 0
  for (const entry of timesheets.value) {
    if (entry.status === 'REJECTED') continue
    if (weekStart(entry.workDate) !== start) continue
    total += Number(entry.hours || 0)
  }
  for (const row of [form.value, ...extraEntries.value]) {
    if (!row.workDate || weekStart(row.workDate) !== start) continue
    const hours = Number(row.hours)
    if (Number.isFinite(hours) && hours > 0) total += hours
  }
  return {
    total,
    regular: Math.min(total, 40),
    extra: Math.max(total - 40, 0),
  }
})

function projectName(projectId) {
  return projects.value.find((project) => project.id === projectId)?.name || 'Entity'
}

function rowHasValue(row) {
  return Boolean(row.projectId || row.workDate || String(row.hours || '').trim() || row.comments.trim())
}

function validateRow(row) {
  if (!row.projectId) return 'Select an entity.'
  if (!row.workDate || row.workDate > today) return 'Choose today or an earlier work date.'
  const hours = Number(row.hours)
  if (!Number.isFinite(hours) || hours < 0.25 || hours > 24) return 'Enter working hours between 0.25 and 24.'
  if (!row.comments.trim()) return 'Add a comment for this entity.'
  return ''
}

function resetTimesheetForm() {
  form.value = emptyRow()
  extraEntries.value = []
  addForm.value = emptyRow()
  addError.value = ''
  addDialog.value = false
}

function openAddDialog() {
  addForm.value = emptyRow()
  addError.value = ''
  addDialog.value = true
}

function closeAddDialog() {
  addDialog.value = false
  addForm.value = emptyRow()
  addError.value = ''
}

function addExtraEntry() {
  addError.value = ''
  const message = validateRow(addForm.value)
  if (message) {
    addError.value = message
    return
  }
  extraEntries.value.push({
    projectId: addForm.value.projectId,
    workDate: addForm.value.workDate,
    hours: addForm.value.hours,
    comments: addForm.value.comments.trim(),
  })
  closeAddDialog()
}

function removeExtraEntry(index) {
  extraEntries.value.splice(index, 1)
}

function statusColor(status) {
  if (status === 'APPROVED') return 'success'
  if (status === 'REJECTED') return 'error'
  return 'warning'
}

async function loadDashboard() {
  loading.value = true
  errorMessage.value = ''
  try {
    dashboard.value = await fetchEmployeeDashboard()
    phone.value = dashboard.value?.profile?.phone || ''
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to load the employee portal.'
  } finally {
    loading.value = false
  }
}

async function onSubmit() {
  successMessage.value = ''
  errorMessage.value = ''

  const entries = []
  if (rowHasValue(form.value) || extraEntries.value.length === 0) {
    const message = validateRow(form.value)
    if (message) {
      errorMessage.value = message
      return
    }
    entries.push(form.value)
  }
  entries.push(...extraEntries.value)

  const dayTotals = {}
  for (const entry of timesheets.value) {
    if (entry.status === 'REJECTED') continue
    dayTotals[entry.workDate] = (dayTotals[entry.workDate] || 0) + Number(entry.hours || 0)
  }

  for (const row of entries) {
    const message = validateRow(row)
    if (message) {
      errorMessage.value = message
      return
    }
    const hours = Number(row.hours)
    dayTotals[row.workDate] = (dayTotals[row.workDate] || 0) + hours
    if (dayTotals[row.workDate] > 24) {
      errorMessage.value = 'A day cannot exceed 24 working hours.'
      return
    }
  }

  saving.value = true
  try {
    await submitEmployeeTimesheet(
      entries.map((row) => ({
        projectId: row.projectId,
        workDate: row.workDate,
        hours: Number(row.hours),
        workDescription: row.comments.trim(),
      })),
    )
    successMessage.value = 'Timesheet submitted for review.'
    resetTimesheetForm()
    await loadDashboard()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to submit the timesheet.'
  } finally {
    saving.value = false
  }
}

async function saveProfile() {
  successMessage.value = ''
  errorMessage.value = ''
  profileSaving.value = true
  try {
    await updateEmployeeProfile({ phone: phone.value.trim() })
    successMessage.value = 'Your contact number was updated.'
    await loadDashboard()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to update your profile.'
  } finally {
    profileSaving.value = false
  }
}

async function savePassword() {
  successMessage.value = ''
  errorMessage.value = ''
  if (passwordForm.value.newPassword.length < 8) {
    errorMessage.value = 'New password must be at least 8 characters.'
    return
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    errorMessage.value = 'New password and confirmation do not match.'
    return
  }
  passwordSaving.value = true
  try {
    await changePortalPassword({
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword,
    })
    passwordForm.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
    successMessage.value = 'Password changed. This session is still signed in.'
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to change your password.'
  } finally {
    passwordSaving.value = false
  }
}

onMounted(() => {
  resetTimesheetForm()
  loadDashboard()
})
</script>

<template>
  <PortalShell v-model:section="section" eyebrow="Employee Portal" :items="navItems">
    <v-alert v-if="errorMessage" class="mb-4" type="error" variant="tonal" border="start">
      {{ errorMessage }}
    </v-alert>
    <v-alert v-if="successMessage" class="mb-4" type="success" variant="tonal" border="start">
      {{ successMessage }}
    </v-alert>

    <v-card v-if="loading" class="glass-card pa-8 text-center">
      <v-progress-circular color="primary" indeterminate />
      <p class="page-copy mt-4">Loading employee portal...</p>
    </v-card>

    <template v-else>
      <div v-show="section === 'dashboard'">
        <v-row dense>
          <v-col cols="12" sm="6" lg="3">
            <v-card class="glass-card pa-5">
              <p class="mini-kicker">Total hours</p>
              <p class="metric mt-2">{{ hoursLabel(summary.totalHours) }}</p>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" lg="3">
            <v-card class="glass-card pa-5">
              <p class="mini-kicker">This week regular</p>
              <p class="metric mt-2">{{ hoursLabel(summary.weekRegularHours) }}</p>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" lg="3">
            <v-card class="glass-card pa-5">
              <p class="mini-kicker">This week extra</p>
              <p class="metric mt-2">{{ hoursLabel(summary.weekExtraHours) }}</p>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" lg="3">
            <v-card class="glass-card pa-5">
              <p class="mini-kicker">Bonus hours</p>
              <p class="metric mt-2">{{ hoursLabel(summary.bonusHours) }}</p>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" lg="3">
            <v-card class="glass-card pa-5">
              <p class="mini-kicker">Pending review</p>
              <p class="metric mt-2">{{ hoursLabel(summary.pendingHours) }}</p>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" lg="3">
            <v-card class="glass-card pa-5">
              <p class="mini-kicker">Approved</p>
              <p class="metric mt-2">{{ hoursLabel(summary.approvedHours) }}</p>
            </v-card>
          </v-col>
        </v-row>
        <v-card class="glass-card pa-6 mt-4">
          <p class="mini-kicker">Recent activity</p>
          <p v-if="!(dashboard?.recentActivity || []).length" class="page-copy">
            Submitted and reviewed timesheets will appear here.
          </p>
          <div v-else class="d-flex flex-column ga-3 mt-4">
            <div v-for="item in dashboard.recentActivity" :key="item.id" class="project-row">
              <p class="meta-value">{{ item.message }}</p>
              <p class="meta-label">{{ formatDateTime(item.occurredAt) }}</p>
            </div>
          </div>
        </v-card>
      </div>

      <div v-show="section === 'profile'">
        <v-row dense>
          <v-col cols="12" lg="6">
            <v-card class="glass-card pa-6">
              <p class="mini-kicker">Employment details</p>
              <p class="page-copy">Employee ID, role, department, and email are managed by an administrator.</p>
              <v-row class="mt-2" dense>
                <v-col cols="12" sm="6">
                  <p class="meta-label">Employee ID</p>
                  <p class="meta-value">{{ display(profile.employeeCode) }}</p>
                </v-col>
                <v-col cols="12" sm="6">
                  <p class="meta-label">Name</p>
                  <p class="meta-value">{{ display(profile.fullName) }}</p>
                </v-col>
                <v-col cols="12" sm="6">
                  <p class="meta-label">Designation</p>
                  <p class="meta-value">{{ display(profile.designation) }}</p>
                </v-col>
                <v-col cols="12" sm="6">
                  <p class="meta-label">Department</p>
                  <p class="meta-value">{{ display(profile.department) }}</p>
                </v-col>
                <v-col cols="12">
                  <p class="meta-label">Email</p>
                  <p class="meta-value">{{ display(profile.email) }}</p>
                </v-col>
              </v-row>
            </v-card>
          </v-col>
          <v-col cols="12" lg="6">
            <v-card class="glass-card pa-6 mb-4">
              <p class="mini-kicker">Contact number</p>
              <v-form class="mt-4" @submit.prevent="saveProfile">
                <v-text-field v-model="phone" label="Phone number" placeholder="+1 605 592 0819" />
                <v-btn :loading="profileSaving" color="primary" type="submit">Save contact number</v-btn>
              </v-form>
            </v-card>
            <v-card class="glass-card pa-6">
              <p class="mini-kicker">Change password</p>
              <v-form class="mt-4" @submit.prevent="savePassword">
                <v-text-field v-model="passwordForm.currentPassword" class="mb-3" label="Current password" type="password" />
                <v-text-field v-model="passwordForm.newPassword" class="mb-3" label="New password" type="password" />
                <v-text-field v-model="passwordForm.confirmPassword" class="mb-4" label="Confirm new password" type="password" />
                <v-btn :loading="passwordSaving" color="primary" type="submit">Update password</v-btn>
              </v-form>
            </v-card>
          </v-col>
        </v-row>
      </div>

      <v-card v-show="section === 'projects'" class="glass-card pa-6">
        <p class="mini-kicker">Active entities</p>
        <p v-if="projects.length === 0" class="page-copy">
          No active entities are available yet. An administrator needs to create an entity before you can submit time.
        </p>
        <div v-else class="d-flex flex-column ga-3 mt-4">
          <div v-for="project in projects" :key="project.id" class="project-row">
            <p class="meta-value">{{ project.name }}</p>
            <p class="project-copy">{{ project.description || 'Active entity' }}</p>
          </div>
        </div>
      </v-card>

      <v-card v-show="section === 'timesheet'" class="glass-card pa-6">
        <p class="mini-kicker">Submit timesheet</p>
        <p class="page-copy">
          A day can include up to 24 hours. The first 40 hours in a Monday to Sunday week are regular work. Hours past 40 are extra hours for bonus.
        </p>
        <p class="week-hours mt-3">
          Selected week: {{ hoursLabel(currentWeekHours.regular) }} regular, {{ hoursLabel(currentWeekHours.extra) }} extra for bonus.
        </p>
        <v-form class="mt-4" autocomplete="off" @submit.prevent="onSubmit">
          <div class="timesheet-row">
            <v-select
              v-model="form.projectId"
              :items="projects"
              item-title="name"
              item-value="id"
              label="Select an entity"
              :disabled="projects.length === 0"
              hide-details
              no-data-text="No active entities"
              autocomplete="off"
            />
            <v-text-field
              v-model="form.workDate"
              label="Work date"
              type="date"
              :max="today"
              hide-details
              autocomplete="off"
            />
            <v-text-field
              v-model="form.hours"
              label="Working hours"
              type="number"
              min="0.25"
              max="24"
              step="0.25"
              hide-details
              autocomplete="off"
            />
            <v-text-field
              v-model="form.comments"
              label="Comments"
              maxlength="2000"
              hide-details
              autocomplete="off"
            />
          </div>
          <div v-if="extraEntries.length" class="extra-entry-list">
            <div v-for="(entry, index) in extraEntries" :key="`${entry.projectId}-${entry.workDate}-${index}`" class="extra-entry">
              <div>
                <p class="meta-value">{{ projectName(entry.projectId) }}</p>
                <p class="meta-label mt-1">
                  {{ formatDate(entry.workDate) }} · {{ hoursLabel(entry.hours) }} · {{ entry.comments }}
                </p>
              </div>
              <v-btn
                icon="mdi-close"
                variant="text"
                aria-label="Remove this added hours entry"
                @click="removeExtraEntry(index)"
              />
            </div>
          </div>
          <div class="timesheet-actions">
            <v-btn color="secondary" variant="tonal" type="button" :disabled="projects.length === 0" @click="openAddDialog">
              Add another project working hours
            </v-btn>
            <v-btn :loading="saving" color="primary" type="submit" :disabled="projects.length === 0">
              Submit timesheet
            </v-btn>
          </div>
        </v-form>
      </v-card>

      <v-dialog v-model="addDialog" max-width="560" scrim="rgba(3, 8, 20, 0.72)">
        <v-card class="timesheet-dialog pa-6">
          <p class="mini-kicker">Add another project working hours</p>
          <p class="page-copy">Enter the entity, work date, hours, and comments for this additional entry.</p>
          <v-alert v-if="addError" class="mt-4" type="error" variant="tonal" border="start">
            {{ addError }}
          </v-alert>
          <v-form class="mt-4" autocomplete="off" @submit.prevent="addExtraEntry">
            <v-select
              v-model="addForm.projectId"
              class="mb-3"
              :items="projects"
              item-title="name"
              item-value="id"
              label="Select an entity"
              hide-details
              no-data-text="No active entities"
              autocomplete="off"
            />
            <v-text-field
              v-model="addForm.workDate"
              class="mb-3"
              label="Work date"
              type="date"
              :max="today"
              hide-details
              autocomplete="off"
            />
            <v-text-field
              v-model="addForm.hours"
              class="mb-3"
              label="Working hours"
              type="number"
              min="0.25"
              max="24"
              step="0.25"
              hide-details
              autocomplete="off"
            />
            <v-text-field
              v-model="addForm.comments"
              class="mb-4"
              label="Comments"
              maxlength="2000"
              hide-details
              autocomplete="off"
            />
            <div class="d-flex ga-2 flex-wrap">
              <v-btn color="primary" type="submit">Add hours</v-btn>
              <v-btn variant="text" type="button" @click="closeAddDialog">Cancel</v-btn>
            </div>
          </v-form>
        </v-card>
      </v-dialog>

      <v-card v-show="section === 'history'" class="glass-card pa-6">
        <p class="mini-kicker mb-3">Timesheet history</p>
        <p v-if="timesheets.length === 0" class="page-copy">No timesheets have been submitted yet.</p>
        <div v-else class="table-scroll">
          <v-table class="transparent-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Project</th>
                <th>Time worked</th>
                <th>Regular hours</th>
                <th>Extra hours</th>
                <th>Work status</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in timesheets" :key="entry.id">
                <td>{{ formatDate(entry.workDate) }}</td>
                <td>{{ entry.projectName }}<br /><span class="meta-label">{{ entry.projectCode }}</span></td>
                <td>{{ formatShift(entry) }}</td>
                <td>{{ hoursLabel(entry.regularHours) }}</td>
                <td>{{ hoursLabel(entry.extraHours) }}</td>
                <td class="message-cell">{{ entry.workDescription }}</td>
                <td>
                  <v-chip :color="statusColor(entry.status)" size="small" variant="tonal">{{ entry.status }}</v-chip>
                  <p v-if="entry.reviewNote" class="meta-label mt-2">{{ entry.reviewNote }}</p>
                </td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </v-card>
    </template>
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

.page-copy,
.project-copy {
  margin: 14px 0 0;
  color: var(--text-copy);
  line-height: 1.7;
}

.project-copy {
  margin: 6px 0 0;
  font-size: 0.92rem;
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

.meta-label {
  margin: 0;
  color: var(--text-kicker);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
}

.meta-value {
  margin: 4px 0 0;
  color: var(--text-card-title);
  font-weight: 600;
}

.project-row {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--surface-card-border);
}

.table-scroll {
  overflow-x: auto;
}

.transparent-table {
  background: transparent;
  min-width: 920px;
}

.transparent-table :deep(th),
.transparent-table :deep(td) {
  color: var(--text-card-copy);
  vertical-align: top;
}

.message-cell {
  max-width: 320px;
  white-space: pre-line;
}

.timesheet-row {
  display: grid;
  grid-template-columns: minmax(160px, 1.3fr) minmax(140px, 0.9fr) minmax(120px, 0.7fr) minmax(180px, 1.5fr);
  gap: 12px;
  align-items: start;
  margin-bottom: 14px;
}

.extra-entry-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 4px 0 14px;
}

.extra-entry {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: start;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--surface-card-border);
}

.timesheet-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.week-hours {
  margin: 0;
  color: var(--text-card-title);
  font-weight: 600;
}

@media (max-width: 1100px) {
  .timesheet-row {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 700px) {
  .timesheet-row {
    grid-template-columns: 1fr;
  }
}
</style>

<style>
.timesheet-dialog.v-card {
  background: #f7fbff !important;
  border: 1px solid rgba(110, 180, 245, 0.42);
  box-shadow: 0 22px 56px rgba(15, 23, 42, 0.22);
  opacity: 1;
}

body[data-site-theme='dark'] .timesheet-dialog.v-card {
  background: #101b38 !important;
  border-color: rgba(120, 186, 255, 0.34);
  box-shadow: 0 22px 56px rgba(0, 0, 0, 0.5);
}
</style>
