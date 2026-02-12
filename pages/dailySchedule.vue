<template>
  <RTPageWrapper class="schedule-main">
    <div>
      <!-- Header Section -->
      <div class="header-section">
        <div class="header-content">
          <div class="header-title">
            <UIcon name="i-heroicons-calendar-days" class="header-icon" />
            <span>{{ $t('daily_schedule') }}</span>
          </div>
        </div>
        <UButton
          icon="i-heroicons-plus"
          :label="$t('add')"
          @click="openDrawer"
          class="add-button"
        />
      </div>

      <RTSlideover v-model="isFormOpen">
          <UForm :state="form" @submit="submitSchedule" class="form-container">
            <UFormGroup
              v-for="(field, index) in fields"
              :key="index"
              :label="field.label"
              :name="field.key"
              class="form-group"
            >
              <UInput
                v-if="field.type !== 'select'"
                v-model="form[field.key]"
                :type="field.type"
                class="form-input"
              />
              <USelect
                v-else
                v-model="form[field.key]"
                :options="field.options"
                class="form-select"
              />
            </UFormGroup>

            <div class="form-actions">
              <!-- <RTYButtons :actions="[
                {type: 'cancel', icon:'cancel'},
                {type: 'create', icon:'create'}
              ]" /> -->
              <UButton
                type="button"
                color="gray"
                label="Cancel"
                @click="isFormOpen = false"
                class="cancel-button"
              />
              <UButton
                type="submit"
                label="Save Schedule"
                :loading="isSubmitting"
                class="submit-button"
              />
            </div>
          </UForm>
      </RTSlideover>
      
      <!-- Schedule Table -->
      <div class="schedule-table-container">
        <div class="table-wrapper">
          <table class="schedule-table">
            <thead>
              <tr>
                <th class="time-header">{{ $t('time')}}</th>
                <th 
                  v-for="day in daysOfWeek" 
                  :key="day" 
                  class="day-header font-bold"
                >
                  {{ $t(`${day}`) }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="timeSlot in schedules" :key="`${timeSlot.StartTime}-${timeSlot.EndTime}`" class="table-row">
                <!-- Time column -->
                <td class="time-cell whitespace-nowrap font-semibold">
                  {{ `${formatTime(timeSlot.StartTime)}-${formatTime(timeSlot.EndTime)}` }}
                </td>

                <!-- Loop through days -->
                <td
                  v-for="day in schedules?.map(d => d.DayOfWeek)"
                  :key="`${day}-${timeSlot.StartTime}`"
                  class="day-cell"
                >
                  <div>
                    <!-- 🔄 Global loading (initial fetch) -->
                    <template v-if="loading">
                      <UIcon name="i-heroicons-arrow-path" class="animate-spin text-gray-400" />
                    </template>

                    <!-- ✅ Popover if schedule exists -->
                    <template v-else-if="getScheduleAt(day, timeSlot.StartTime)[0]">
                      <UPopover :popper="{ placement: 'bottom-end' }">
                        <div
                          class="class-cell"
                          :style="getCellStyle(getScheduleAt(day, timeSlot.StartTime))"
                          @click="viewDetails(getScheduleAt(day, timeSlot.StartTime))"
                        >
                          {{ getScheduleAt(day, timeSlot.StartTime)[0]?.RoomName }}
                        </div>

                        <template #panel>
                          <div class="popover-content">
                            <div class="popover-item">
                              <UIcon name="i-heroicons-academic-cap" class="popover-icon" />
                              <span class="popover-label self-start">{{ $t('class') }}:</span>
                              <span>{{ getScheduleAt(day, timeSlot.StartTime)[0]?.ClassName }}</span>
                            </div>
                            <div class="popover-item">
                              <UIcon name="i-heroicons-book-open" class="popover-icon" />
                              <span class="popover-label self-start">{{ $t('subject') }}:</span>
                              <span>{{ getSubjectName(getScheduleAt(day, timeSlot.StartTime)[0]?.SubjectId) }}</span>
                            </div>
                            <div class="popover-item">
                              <UIcon name="i-heroicons-user" class="popover-icon" />
                              <span class="popover-label self-start">{{ $t('teahcer') }}:</span>
                              <span>{{ getTeacherName(getScheduleAt(day, timeSlot.StartTime)[0]?.TeacherId) }}</span>
                            </div>
                            <div class="popover-item">
                              <UIcon name="i-heroicons-map-pin" class="popover-icon" />
                              <span class="popover-label self-start">{{ $t('room') }}:</span>
                              <span>{{ getRoomName(getScheduleAt(day, timeSlot.StartTime)[0]?.RoomId) }}</span>
                            </div>
                          </div>
                        </template>
                      </UPopover>
                    </template>

                    <!-- ❌ Empty cell if no schedule -->
                    <template v-else>
                      <div class="class-cell empty-cell"></div>
                    </template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
</RTPageWrapper>
</template>
<script setup>
const { t } = useI18n()
const toast = useToast()

const timeSlots = ref([])
// State
const schedules = ref([])
const isFormOpen = ref(false)
const isSubmitting = ref(false)
const loading = ref(false)
const roomList = ref([])
const userList = ref([])
const classList = ref([])

// Form state
const form = reactive({
  ClassId: '',
  SubjectId: '',
  TeacherId: '',
  StartTime: '',
  EndTime: '',
  DayOfWeek: '',
  Room: ''
})

// Initialize
onMounted( async () =>{
  fetchAllData()
  await fetchSchedules()
  console.log('Subject list ----------> ',subjects.value)
})

function formatTime(timeStr) {
  if (!timeStr) return '';

  const [hour, minute] = timeStr.split(':').map(Number);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;

  return `${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`;
}

function openDrawer(){
    console.log("Open drawer ------> ")
    isFormOpen.value = true
}
const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

const fields = [
  { key: 'ClassId', label: t('class'), type: 'select',
    options: classList.value?.map(t => ({ value: t.Id, label: t.Room }))
  },
  { 
    key: 'SubjectId', 
    label: t('subject'), 
    type: 'select',
    options: subjects.value?.map(s => ({ value: s.SubjectId, label: tBy({km: s.SubjectName, en: s.SubjectNameEnglish}) }))
  },
  { 
    key: 'TeacherId', 
    label: t('teacher'), 
    type: 'select',
    options: userList.value?.map(t => ({ value: t.Id, label: tBy({km: t.Name, en: t.NameEnglish}) }))
  },
  { key: 'StartTime', label: t('start_time'), type: 'time' },
  { key: 'EndTime', label: t('end_time'), type: 'time' },
  { 
    key: 'DayOfWeek', 
    label: t('day_of_week'), 
    type: 'select',
    options: daysOfWeek.map(day => ({ value: day.charAt(0).toUpperCase(), label: t(`${day}`) }))
  },
  { key: 'RoomId', label: t('room'), type: 'select' }
]

// Fetch schedules
const fetchSchedules = async () => {
  loading.value = true
  try {
    const { data } = await useHttp('/api/schedules/list',{method:'POST'})
    schedules.value = data || []
    // timeSlots.value = data.map((d) => d.StartTime)
  } catch (error) {
    toast.add({
      title: 'Error',
      description: 'Failed to fetch schedules',
      color: 'red'
    })
  } finally {
    loading.value = false
  }
}

// Submit new schedule
const submitSchedule = async () => {
  isSubmitting.value = true
  try {
    await useHttp('/api/schedules/create', {
      method: 'POST',
      data: form
    })
    if(error) toast.add({color:'red', title: error})
    else {
      toast.add({ title: 'Success', description: 'Schedule added successfully', color: 'green' })
      isFormOpen.value = false
      await fetchSchedules()
    }
  } catch (error) {
    toast.add({ title: e, description: 'Failed to add schedule',  color: 'red'})
  } finally {
    isSubmitting.value = false
  }
}

// Refactored specific functions with debug
async function getRoomData() {
  const { data, error } = await useHttp('/api/room/list', { method: 'POST' });
  console.log("Room ------------> ", data)
  roomList.value = data
}

async function getSubjectData() {
  const { data, error } = await useHttp('/api/subject/list', { method: 'POST' });
  subjects.value = data
  // console.log('🏁 Finished fetching subject data.',data);
}

async function getUserData() {
  const { data, error } = await useHttp('/api/user/list', { method: 'POST' });
  userList.value = data
  // console.log('🏁 Finished fetching user data.',data);
}

async function getClassData() {
  const { data, error } = await useHttp('/api/class/class_list', { method: 'POST' });
  classList.value = data
  console.log('🏁 Finished fetching class data.',data);
}

// Optional: Fetch all at once with debug
async function fetchAllData() {
  await Promise.all([
    getRoomData(),
    getSubjectData(),
    getUserData(),
    getClassData(),
  ]);
}

// Helper functions
const getScheduleAt = (day, time) => {
  return schedules.value?.filter(schedule => 
    schedule.DayOfWeek === day && 
    schedule.StartTime <= time && 
    schedule.EndTime >= time
  )
}

const getSubjectName = (subjectId) => {
  const subject = schedules.value?.find(s => s.SubjectId === subjectId);
  return subject?.SubjectName ?? subjectId;
};

const getRoomName = (roomId) => {
  const subject = schedules.value?.find(s => s.RoomId === roomId);
  return subject?.RoomName ?? roomId;
};

const getTeacherName = (teacherId) => {
  const teacher = schedules.value?.find(t => t.TeacherId === teacherId);
  return teacher?.TeacherName ?? teacherId;
};

const getUniqueSubjectName = (subjectId) => {
  return [...new Set(
    schedules.value
      ?.filter(s => s.SubjectId === subjectId)
      .map(s => s.SubjectName)
  )][0] ?? subjectId;
};

const getCellStyle = (subjectId) => {
  const colors = [
    'bg-blue-100 text-blue-800 hover:bg-blue-200',
    'bg-green-100 text-green-800 hover:bg-green-200',
    'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
    'bg-red-100 text-red-800 hover:bg-red-200',
    'bg-purple-100 text-purple-800 hover:bg-purple-200',
    'bg-pink-100 text-pink-800 hover:bg-pink-200',
    'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'
  ]
  const index = subjects.findIndex(s => s.id === subjectId)
  return colors[index % colors.length]
}

const actionItems = (row) => [
  [{
    label: 'Edit',
    icon: 'i-heroicons-pencil-square-20-solid',
    click: () => editSchedule(row)
  }],
  [{
    label: 'Delete',
    icon: 'i-heroicons-trash-20-solid',
    click: () => deleteSchedule(row.ScheduleId)
  }]
]

const editSchedule = (schedule) => {
  Object.assign(form, schedule)
  isFormOpen.value = true
}

const deleteSchedule = async (id) => {
  try {
    await useHttp(`/api/schedules/delete?Id=${id}`)
    toast.add({
      title: 'Success',
      description: 'Schedule deleted successfully',
      color: 'green'
    })
    await fetchSchedules()
  } catch (error) {
    toast.add({
      title: 'Error',
      description: 'Failed to delete schedule',
      color: 'red'
    })
  }
}



// Appointment data
const appointments = ref([
  {
    no: '01',
    patientName: 'Avila Rahmani',
    dateTime: 'Jul 21, 2025 10:42 AM',
    status: 'Scheduled',
    appointmentType: 'Consultation',
    age: 34,
    room: 'Room 305'
  },
  {
    no: '02',
    patientName: 'Bima Prasetyo',
    dateTime: 'Jul 25, 2025 11:30 AM',
    status: 'Completed',
    appointmentType: 'Checkup',
    age: 42,
    room: 'Online'
  },
  {
    no: '03',
    patientName: 'Clara Wilaya',
    dateTime: 'Jul 24, 2025 02:00 PM',
    status: 'Missed',
    appointmentType: 'Consultation',
    age: 17,
    room: 'Room 103'
  },
  {
    no: '04',
    patientName: 'Daniel Hakim',
    dateTime: 'Jul 23, 2025 09:00 AM',
    status: 'Completed',
    appointmentType: 'Follow-up',
    age: 60,
    room: 'Room 306'
  },
  {
    no: '05',
    patientName: 'Elvina Mohendra',
    dateTime: 'Jul 23, 2025 09:00 AM',
    status: 'Completed',
    appointmentType: 'Follow-up',
    age: 27,
    room: 'Room 306'
  },
  {
    no: '06',
    patientName: 'Suci Hands',
    dateTime: 'Jul 24, 2025 09:00 AM',
    status: 'Scheduled',
    appointmentType: 'Consultation',
    age: 34,
    room: 'Appointment: Suci Hands Due & Time: Jul 24, 2025 09:00 AM'
  },
  {
    no: '07',
    patientName: 'Farhan Putra',
    dateTime: 'Jul 26, 2025 10:30 AM',
    status: 'Completed',
    appointmentType: 'Follow-up',
    age: 34,
    room: 'Zoom: Consultation Status: Scheduled'
  },
  {
    no: '08',
    patientName: 'Gina Safsabila',
    dateTime: 'Jul 26, 2025 01:00 PM',
    status: 'Scheduled',
    appointmentType: 'Checkup',
    age: 21,
    room: 'Online'
  },
  {
    no: '09',
    patientName: 'Hendra Tanjung',
    dateTime: 'Jul 24, 2025 04:30 PM',
    status: 'Missed',
    appointmentType: 'Follow-up',
    age: 56,
    room: 'Room 208'
  },
  {
    no: '10',
    patientName: 'Indah Permata',
    dateTime: 'Jul 25, 2025 12:15 PM',
    status: 'Scheduled',
    appointmentType: 'Consultation',
    age: 49,
    room: 'Room 104'
  }
])

// Main results data
const mainResults = ref([
  'June 2025', 'December 2025', 'February 2025', 'January 2025',
  'July 2025', 'October 2025', 'September 2025', 'November 2025',
  'May 2025', 'July 2025', 'October 2025', 'September 2025',
  'November 2025', 'November 2025'
])

const columnsTable = [
  {
    key: 'ClassName',
    label: t('class'),
    sortable: true,
    class: 'w-16'
  },
{
    key: 'DayOfWeek',
    label: t('day'),
    sortable: true,
    class: 'w-16'
  }
]

// Table columns
const columnsField = [
  {
    key: 'no',
    label: 'No',
    sortable: true,
    class: 'w-16'
  },
  {
    key: 'patientName',
    label: 'Patient Name',
    sortable: true
  },
  {
    key: 'dateTime',
    label: 'Date & Time',
    sortable: true
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true
  },
  {
    key: 'appointmentType',
    label: 'Appointment Type',
    sortable: true
  },
  {
    key: 'age',
    label: 'Age',
    sortable: true,
    class: 'w-16'
  },
  {
    key: 'room',
    label: 'Room'
  },
  {
    key: 'manage',
    label: 'Manage',
    class: 'w-20'
  }
]

// Status color mapping
const getStatusColor = (status) => {
  const statusColors = {
    'Scheduled': 'blue',
    'Completed': 'green',
    'Missed': 'red'
  }
  return statusColors[status] || 'gray'
}

// Manage appointment action
const manageAppointment = (appointment) => {
  // Implement your manage logic here
  console.log('Managing appointment:', appointment)
}

definePageMeta({
  middleware: ['auth'],
  layout: 'layout'
})
</script>

<style lang="scss" scoped>
/* Container Styles */
.schedule-container-main {
  min-height: 100vh;
  // background-color: #f9fafb;
}

/* Header Styles */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
//   margin-bottom: 32px;
}

.header-content {
  display: flex;
  flex-direction: column;
}

.header-title {
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}


.header-icon {
  width: 28px;
  height: 28px;
  color: #3b82f6;
}

.add-button {
  background-color: #3b82f6;
  color: white;
  padding: 8px 16px;
  border-radius: 12px;
  font-weight: 500;
}

.add-button:hover {
  background-color: #2563eb;
}

/* Modal Styles */
// .modal-card {
//   border-radius: 12px;
//   box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
// }

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.close-button {
  padding: 4px;
  border-radius: 12px;
  color: #6b7280;
}

.close-button:hover {
  background-color: #f3f4f6;
  color: #111827;
}

/* Form Styles */
.form-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  margin-bottom: 12px;
}

.form-input, .form-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
}

.cancel-button {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  font-weight: 500;
  background-color: white;
}

.cancel-button:hover {
  background-color: #f3f4f6;
}

.submit-button {
  padding: 8px 16px;
  border-radius: 12px;
  font-weight: 500;
  background-color: #3b82f6;
  color: white;
}

.submit-button:hover {
  background-color: #2563eb;
}

/* Schedule Table Styles */
.schedule-table-container {
  // background-color: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 32px;
  height: 100vh !important;
  overflow: hidden;
}

.table-wrapper {
  overflow-x: auto;
}

.schedule-table {
  width: 100%;
  border-collapse: collapse;
}

.time-header, .day-header {
  padding: 12px 24px;
  background-color: var(--nokor-w-b-5);
  text-align: left;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #e5e7eb;
  font-weight: 700 !important;
}

.day-header {
  text-align: center;
}

.table-row {
  border-bottom: 1px solid #38393a;
}

.table-row:last-child {
  border-bottom: none;
}

.table-row:nth-child(even) {
  background-color: var(--nokor-w-b-5);
}

.table-row:hover {
  background-color: var(--nokor-w-b-5);
}

.time-cell {
  padding: 16px 24px;
  font-size: 14px;
  color: #6b7280;
  border-right: 1px solid var(--nokor-w-b-2);
  width: 191px !important;
  height:120px;
}

.day-cell {
  text-align: center !important;
  border-right: 1px solid #e5e7eb !important;
  width: 210px !important;
  height:120px;
}

.day-cell:last-child {
  border-right: none;
}

.class-cell {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
}

.class-cell:hover {
  opacity: 0.9;
}

/* Popover Styles */
.popover-content {
  padding: 16px;
  max-width: 280px;
}

.popover-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.popover-icon {
  width: 16px;
  height: 16px;
  color: #3b82f6;
}

.popover-label {
  font-weight: 500;
  min-width: 60px;
}

.list-title {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

// .data-table {
//   background-color: white;
//   border-radius: 12px;
//   box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
// }

// .action-button {
//   padding: 4px;
//   border-radius: 6px;
//   color: #6b7280;
// }

// .action-button:hover {
//   background-color: #f3f4f6;
// }















/* Container Styles */
.appointment-main {
  background-color: #f9fafb;
  min-height: 100vh;
}

/* Header Styles */
.header-section {
  margin-bottom: 10px;
}

.upcoming-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.upcoming-title {
  font-size: 18px;
  font-weight: 500;
  color: #111827;
  margin: 0;
}

.pagination-info {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

/* Table Styles */
.table-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 24px;
}

.appointment-table {
  width: 100%;
}

.appointment-table th {
  background-color: #f9fafb;
  padding: 12px 16px;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-align: left;
}

.appointment-table td {
  padding: 12px 16px;
  font-size: 14px;
  color: #374151;
  border-top: 1px solid #e5e7eb;
}

.appointment-table tr:hover td {
  background-color: #f9fafb;
}

.status-badge {
  text-transform: capitalize;
}

/* Results Section Styles */
.results-section {
  margin-top: 24px;
}

.results-title {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 12px;
}

.results-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.month-badge {
  font-size: 13px;
  padding: 4px 8px;
}
</style>