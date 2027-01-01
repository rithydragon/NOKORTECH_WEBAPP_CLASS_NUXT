<template>
  <RTYHead :title="$t('daily_schedule')" />
  <RPageWrapper>
    <RContent>
      <header class="schedule-header">
        <h2 class="schedule-title">
          <UIcon name="i-heroicons-calendar-days" class="schedule-title__icon" />
          {{ $t('daily_schedule') }}
        </h2>
        <div class="flex gap-2">
          <UButton color="gray" variant="ghost" icon="i-heroicons-arrow-path" :loading="loading"
            aria-label="Reload" @click="fetchSchedules" />
          <RBtn type="add" color="add" icon="i-heroicons-plus" :label="$t('add')" @click="openForm()" />
        </div>
      </header>

      <div class="schedule-scroll">
        <table class="schedule-table">
          <thead>
            <tr>
              <th>{{ $t('time') }}</th>
              <th v-for="day in DAYS" :key="day.value">{{ $t(day.key) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading && !schedules.length">
              <td :colspan="DAYS.length + 1"><USkeleton class="h-24 w-full !bg-[var(--color-w-b-5)]" /></td>
            </tr>
            <tr v-else-if="!timeSlots.length">
              <td :colspan="DAYS.length + 1" class="schedule-empty">{{ $t('no_data') }}</td>
            </tr>
            <template v-else>
              <tr v-for="slot in timeSlots" :key="slot.key">
                <th scope="row">{{ formatTime(slot.start) }} - {{ formatTime(slot.end) }}</th>
                <td v-for="day in DAYS" :key="day.value">
                  <div class="flex flex-col items-center gap-1">
                    <RPopover v-for="item in grid[`${slot.key}|${day.value.toLowerCase()}`]" :key="item.ScheduleId">
                      <template #default>
                        <button type="button" class="schedule-chip" :class="chipColor(item.SubjectId)">
                          <strong>{{ subjectName(item) }}</strong>
                          <span>{{ roomName(item) }}</span>
                        </button>
                      </template>

                      <template #panel="{ close }">
                        <div class="schedule-detail">
                          <dl>
                            <template v-for="row in details(item)" :key="row.label">
                              <dt>{{ row.label }}</dt>
                              <dd>{{ row.value }}</dd>
                            </template>
                          </dl>
                          <div class="flex justify-end gap-2">
                            <RBtn type="edit" icon="i-heroicons-pencil-square" color="edit" :label="$t('edit')" @click="close(); openForm(item)"/>
                            <RBtn type="delete" icon="i-heroicons-trash" color="delete" :label="$t('delete')" @click="close(); askDelete(item)"/>
                          </div>
                        </div>
                      </template>
                    </RPopover>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </RContent>
  </RPageWrapper>

  <RSlideover v-model="isFormOpen" :title="$t(form.ClassId ? 'edit_schedule' : 'add_schedule')"
    :prevent-close="isSubmitting">
    <UForm ref="refForm" id="schedule-form" :state="form" :validate="validate" class="flex flex-col gap-4 py-2" @submit="saveSchedule">
      <RSelect v-model="form.ClassId" name="ClassId" :label="$t('class')" :options="options.classes" searchable required />
      <RSelect v-model="form.SubjectId" name="SubjectId" :label="$t('subject')" :options="options.subjects" searchable required />
      <RSelect v-model="form.TeacherId" name="TeacherId" :label="$t('teacher')" :options="options.teachers" searchable required />
      <RSelect v-model="form.RoomId" name="RoomId" :label="$t('room')" :options="options.rooms" searchable required />
      <RSelect v-model="form.DayOfWeek" name="DayOfWeek" :label="$t('day_of_week')" :options="options.days" required />
      <div class="grid grid-cols-2 gap-4">
        <RInput v-model="form.StartTime" name="StartTime" type="time" :label="$t('start_time')" required />
        <RInput v-model="form.EndTime" name="EndTime" type="time" :label="$t('end_time')" required/>
      </div>
    </UForm>

    <template #footer>
      <RBtn type="cancel" color="cancel" :label="$t('close')"  :disabled="isSubmitting" @click="isFormOpen = false"/>
      <RBtn type="save" color="save" :label="$t('save')" :loading="isSubmitting" :diabled="submitting" @click="handleSubmit" />
      <!-- <UButton color="gray" variant="soft" :label="$t('cancel')" :disabled="isSubmitting" @click="isFormOpen = false" />
      <UButton type="submit" form="schedule-form" :label="$t('save')" :loading="isSubmitting" /> -->
    </template>
  </RSlideover>
</template>

<script setup>
definePageMeta({ layout: 'navbar', middleware: ['auth'] })

const { t } = useI18n()
const toast = useToast()
const confirm = useConfirmStore()
const refForm = ref()

function handleSubmit(){
  refForm.value?.submit()
}
// `value` must match what the API stores in DayOfWeek
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  .map(key => ({ key, value: key[0].toUpperCase() + key.slice(1) }))

const CHIP_COLORS = [
  'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200',
  'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200',
  'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200',
  'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-200'
]
const chipColor = id => CHIP_COLORS[(Number(id) || 0) % CHIP_COLORS.length]

// ---------- Data ----------
const schedules = ref([])
const loading = ref(false)
const lookups = reactive({ rooms: [], subjects: [], users: [], classes: [] })

async function request(url, options = { method: 'POST' }) {
  const { data, error } = await useHttp(url, options)
  if (error.value) throw error.value
  return data.value
}

const showError = (title, error) =>
  toast.add({ title, description: error?.message ?? error?.Message, color: 'red' })

async function loadLookup(key, url) {
  try {
    lookups[key] = await request(url) ?? []
  } catch (error) {
    showError(`${t('something_went_wrong')} (${key})`, error)
  }
}

async function fetchSchedules() {
  loading.value = true
  try {
    schedules.value = await request('/api/schedules/list') ?? []
  } catch (error) {
    showError(t('something_went_wrong'), error)
  } finally {
    loading.value = false
  }
}

onMounted(() => Promise.all([
  fetchSchedules(),
  loadLookup('rooms', '/api/room/list'),
  loadLookup('subjects', '/api/subject/list'),
  loadLookup('users', '/api/user/list'),
  loadLookup('classes', '/api/class/list')
]))

// computed, so options fill in after loading and follow the locale
const options = computed(() => ({
  rooms: lookups.rooms.map(r => ({ value: r.Id, label: r.RoomName })),
  subjects: lookups.subjects.map(s => ({ value: s.SubjectId, label: tBy({ km: s.Name, en: s.NameEnglish }) })),
  teachers: lookups.users.map(u => ({ value: u.Id, label: tBy({ km: u.Name, en: u.NameEnglish }) })),
  classes: lookups.classes.map(c => ({ value: c.Id, label: c.ClassName ?? c.Room })),
  days: DAYS.map(d => ({ value: d.value, label: t(d.key) }))
}))

// ---------- Grid ----------
const toTime = value => value?.slice(0, 5) ?? ''
const slotKey = s => `${toTime(s.StartTime)}-${toTime(s.EndTime)}`

const timeSlots = computed(() => {
  const slots = new Map(schedules.value.map(s => [
    slotKey(s),
    { key: slotKey(s), start: toTime(s.StartTime), end: toTime(s.EndTime) }
  ]))
  return [...slots.values()].sort((a, b) => a.key.localeCompare(b.key))
})

const grid = computed(() => schedules.value.reduce((cells, s) => {
  const key = `${slotKey(s)}|${String(s.DayOfWeek).toLowerCase()}`
  ;(cells[key] ??= []).push(s)
  return cells
}, {}))

function formatTime(value) {
  const [hour, minute] = value.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`
}

const labelOf = (list, id) => list.find(o => o.value === id)?.label
const subjectName = s => labelOf(options.value.subjects, s.SubjectId) ?? tBy({km:s.SubjectName,en: s.SubjectEnglishName})
const roomName = s => labelOf(options.value.rooms, s.RoomId) ?? s.RoomName

const details = s => [
  { label: t('class'), value: labelOf(options.value.classes, s.ClassId) ?? s.ClassName },
  { label: t('subject'), value: subjectName(s) },
  { label: t('teacher'), value: labelOf(options.value.teachers, s.TeacherId) ?? s.TeacherName },
  { label: t('room'), value: roomName(s) }
]

// ---------- Create / update ----------
const emptyForm = () => ({
  ScheduleId: null, ClassId: null, SubjectId: null, TeacherId: null,
  RoomId: null, DayOfWeek: null, StartTime: '', EndTime: ''
})
const form = reactive(emptyForm())
const isFormOpen = ref(false)
const isSubmitting = ref(false)

function openForm(item) {
  // copy only the form's own fields, never the whole row
  const values = emptyForm()
  if (item) {
    for (const key in values) values[key] = item[key] ?? values[key]
    values.StartTime = toTime(item.StartTime)
    values.EndTime = toTime(item.EndTime)
    values.DayOfWeek = DAYS.find(d => d.key === String(item.DayOfWeek).toLowerCase())?.value ?? null
  }
  Object.assign(form, values)
  isFormOpen.value = true
}

// a UX guard only: the server must enforce this too
const hasConflict = state => schedules.value.some(s =>
  s.ScheduleId !== state.ScheduleId &&
  String(s.DayOfWeek).toLowerCase() === state.DayOfWeek?.toLowerCase() &&
  toTime(s.StartTime) < state.EndTime && toTime(s.EndTime) > state.StartTime &&
  ['ClassId', 'TeacherId', 'RoomId'].some(key => s[key] === state[key])
)

function validate(state) {
  const errors = ['ClassId', 'SubjectId', 'TeacherId', 'RoomId', 'DayOfWeek', 'StartTime', 'EndTime']
    .filter(path => state[path] === null || state[path] === '')
    .map(path => ({ path, message: t('required_field') }))

  if (errors.length) return errors
  if (state.EndTime <= state.StartTime) return [{ path: 'EndTime', message: t('end_after_start') }]
  if (hasConflict(state)) return [{ path: 'StartTime', message: t('schedule_conflict') }]
  return []
}

async function saveSchedule() {
  if (isSubmitting.value) return
  isSubmitting.value = true
  const { ScheduleId, ...payload } = form
  try {
    const result = await request(`/api/schedules/${ScheduleId ? 'update' : 'create'}`, {
      method: 'POST',
      data: ScheduleId ? { ScheduleId, ...payload } : payload
    })
    toast.add({ title: result?.Message || t('saved'), color: 'green' })
    isFormOpen.value = false
    await fetchSchedules()
  } catch (error) {
    showError(t('something_went_wrong'), error)
  } finally {
    isSubmitting.value = false
  }
}

// ---------- Delete ----------
function askDelete(item) {
  confirm.show({
    type: 'delete',
    message: t('do_you_want_to_delete', { value: subjectName(item) }),
    confirmText: t('agree_delete'),
    onConfirm: async () => {
      try {
        const { data, error } = await useHttp(`/api/schedules/delete?Id=${item.Id}`, {method:'GET'})
        if(error.value) throw error.value
        toast.add({ title: t('deleted'), color: 'green' })
        await fetchSchedules()
      } catch (error) {
        showError(t('something_went_wrong'), error)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.schedule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.schedule-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  font-weight: 700;

  &__icon { width: 1.75rem; height: 1.75rem; color: var(--c-accent); }
}

.schedule-scroll {
  overflow: auto;
  // max-height: calc(100dvh - 12rem);
  border: 1px solid var(--color-w-b-5);
  border-radius: 0.75rem;
}

.schedule-table {
  width: 100%;
  min-width: 56rem;
  border-collapse: collapse;

  th, td {
    padding: 0.75rem;
    border-bottom: 1px solid var(--color-w-b-5);
    border-right: 1px solid var(--color-w-b-5);
    text-align: center;
  }

  thead th {
    position: sticky;
    top: 0;
    z-index: 1;
    background: transparent;
    font-size: 0.75rem;
    text-transform: uppercase;
  }

  tbody th {
    width: 11rem;
    font-size: 0.875rem;
    white-space: nowrap;
  }
}

.schedule-empty { height: 10rem; color: var(--c-muted); }

.schedule-chip {
  display: flex;
  flex-direction: column;
  min-width: 7rem;
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.8125rem;
}

.schedule-detail {
  display: grid;
  gap: 0.75rem;
  width: 17rem;
  padding: 1rem;

  dl { display: grid; grid-template-columns: auto 1fr; gap: 0.375rem 0.75rem; }
  dt { color: var(--color-w-b-1); display: flex; flex-direction: column; justify-content: start;}
  dd { color: var(--color-w-b-1); display: flex; flex-direction: column; justify-content: start; }
}
</style>