<template>
  <RTYHead
    :title="$t('home_page')"
    description="Welcome to our website"
    :keywords="['website', 'nuxt']"
  />
  <RPageWrapper>
    <RContent>
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold">{{ $t('teaching') }}</h2>
        <p class="text-sm text-muted">
          {{ teachingList.length }} {{ $t('record') }}
        </p>
      </div>
      <div class="flex gap-2">
        <RBtn
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="outline"
          :loading="isLoading"
          @click="reloadTeachingList"
        >
          {{ $t('reload') }}
        </RBtn>
        <RBtn icon="i-lucide-plus" @click="openForm()">
          {{ $t('add') }}
        </RBtn>
      </div>
    </div>

    <!-- Filters -->
    <section class="rty-card filter-card mt-4">
      <select v-model="filters.Room" class="form-select">
        <option value="">{{ $t('select_room') }}</option>
        <option v-for="room in roomList" :key="room.ID" :value="room.ID">
          {{ room.ROOM_NAME }}
        </option>
      </select>

      <select v-model="filters.Time" class="form-select">
        <option value="">{{ $t('select_time') }}</option>
        <option v-for="time in timeList" :key="time.ID" :value="time.ID">
          {{ time.TIME_SLOT }}
        </option>
      </select>

      <select v-model="filters.Course" class="form-select">
        <option value="">{{ $t('select_course') }}</option>
        <option
          v-for="course in courseList"
          :key="course.Id"
          :value="course.Id"
        >
          {{ tBy({ en: course.Title, km: course.EnglishTitle }) }}
        </option>
      </select>

      <RBtn
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        :disabled="!activeFilters"
        @click="resetFilters"
      >
        {{ $t('reset') }}
      </RBtn>
    </section>

    <!-- Table -->
    <section class="rty-card mt-4">
      <div class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th v-for="c in columns" :key="c">{{ $t(c) }}</th>
              <th class="text-right">{{ $t('action') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="isLoading">
              <tr v-for="n in 5" :key="n">
                <td v-for="c in columns.length + 1" :key="c">
                  <USkeleton class="h-4 w-full" />
                </td>
              </tr>
            </template>

            <template v-else-if="teachingList.length">
              <tr v-for="(item, i) in teachingList" :key="item.Id ?? i">
                <td class="font-medium">{{ item.CourseTitle }}</td>
                <td>
                  <UBadge
                    color="neutral"
                    variant="outline"
                    :label="item.RoomName"
                  />
                </td>
                <td>
                  {{ tBy({ en: item.BatchEnglishName, km: item.BatchName }) }}
                </td>
                <td>{{ item.Duration }}</td>
                <td>
                  {{ tBy({
                    en: item.AcademicEnglishName,
                    km: item.AcademicName,
                  }) }}
                </td>
                <td>{{ item.SemesterName }}</td>
                <td>
                  <div class="flex justify-end gap-1">
                    <RBtn
                      icon="i-lucide-pencil"
                      color="neutral"
                      variant="ghost"
                      size="sm"
                      @click="openForm(item)"
                    />
                    <RBtn
                      icon="i-lucide-trash-2"
                      color="error"
                      variant="ghost"
                      size="sm"
                      @click="askDelete(item)"
                    />
                  </div>
                </td>
              </tr>
            </template>

            <tr v-else>
              <td :colspan="columns.length + 1">
                <div class="empty-state">
                  <RIcon name="i-lucide-database" class="size-8" />
                  <span>{{ $t('no_data') }}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Original actions -->
    <div class="mt-4 flex flex-wrap justify-center gap-2">
      <RBtn
        v-for="a in actions"
        :key="a.key"
        :icon="a.icon"
        color="neutral"
        variant="ghost"
        @click="openModal(a.key, $t(a.label))"
      >
        {{ $t(a.label) }}
      </RBtn>
    </div>

    <!-- Create / Edit -->
    <UModal
      v-model:open="formOpen"
      :title="form.Id ? $t('edit') : $t('add')"
    >
      <template #body>
        <div class="grid gap-4">
          <label class="form-field">
            <span>{{ $t('room') }}</span>
            <select v-model="form.Room" class="form-select">
              <option value="">{{ $t('select_room') }}</option>
              <option v-for="r in roomList" :key="r.ID" :value="r.ID">
                {{ r.ROOM_NAME }}
              </option>
            </select>
          </label>

          <label class="form-field">
            <span>{{ $t('time') }}</span>
            <select v-model="form.Time" class="form-select">
              <option value="">{{ $t('select_time') }}</option>
              <option v-for="t in timeList" :key="t.ID" :value="t.ID">
                {{ t.TIME_SLOT }}
              </option>
            </select>
          </label>

          <label class="form-field">
            <span>{{ $t('subject') }}</span>
            <select v-model="form.Course" class="form-select">
              <option value="">{{ $t('select_course') }}</option>
              <option v-for="c in courseList" :key="c.Id" :value="c.Id">
                {{ tBy({ en: c.Title, km: c.EnglishTitle }) }}
              </option>
            </select>
          </label>
        </div>
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <RBtn color="neutral" variant="outline" @click="formOpen = false">
            {{ $t('cancel') }}
          </RBtn>
          <RBtn
            icon="i-lucide-save"
            :loading="isSaving"
            :disabled="!canSave"
            @click="saveForm"
          >
            {{ $t('save') }}
          </RBtn>
        </div>
      </template>
    </UModal>

    <!-- Delete confirm -->
    <UModal
      v-model:open="deleteOpen"
      :title="$t('delete')"
      :description="confirmMessage"
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <RBtn color="neutral" variant="outline" @click="deleteOpen = false">
            {{ $t('cancel') }}
          </RBtn>
          <RBtn
            color="error"
            icon="i-lucide-trash-2"
            :loading="isSaving"
            @click="confirmDelete"
          >
            {{ $t('delete') }}
          </RBtn>
        </div>
      </template>
    </UModal>

    <!-- Original modals -->
    <StudentScoreEntryModal
      v-if="modals.score"
      v-model:open="modals.score"
      :isModalOpen="modals.score"
      :modalMode="modalMode"
      :modalData="modalData"
      :confirmMessage="confirmMessage"
      @close="modals.score = false"
      @save="handleSave"
    />
    <StudentListModal
      v-if="modals.list"
      :isModalOpen="modals.list"
      :modalMode="modalMode"
      :modalData="modalData"
      :confirmMessage="confirmMessage"
      @close="modals.list = false"
    />
    <StudentAttendanceModal
      v-if="modals.attendance"
      :isModalOpen="modals.attendance"
      :modalMode="modalMode"
      :modalData="modalData"
      :confirmMessage="confirmMessage"
      @close="modals.attendance = false"
    />
    <TimeScheduleModal
      v-if="modals.time"
      :isModalOpen="modals.time"
      :modalMode="modalMode"
      :modalData="modalData"
      :confirmMessage="confirmMessage"
      @close="modals.time = false"
    />
    </RContent>
  </RPageWrapper>
</template>

<script setup>
definePageMeta({
  layout: 'navbar',
  middleware: 'auth',
  pageTitle: 'RITHTHY',
})

const { t } = useI18n()
const toast = useToast()

// ---------- State ----------
const isLoading = ref(false)
const isSaving = ref(false)
const teachingList = ref([])
const courseList = ref([])
const roomList = ref([])
const timeList = ref([])

// "" = no filter (matches the native <option value="">)
const filters = reactive({ Room: '', Time: '', Course: '' })

const columns = [
  'subject', 'room', 'batch', 'time', 'year', 'semester',
]

const actions = [
  { key: 'score', label: 'score_entry', icon: 'i-lucide-pencil-line' },
  { key: 'attendance', label: 'attendance_entry', icon: 'i-lucide-user-check' },
  { key: 'time', label: 'time_record', icon: 'i-lucide-calendar-clock' },
]

const activeFilters = computed(
  () => Object.values(filters).filter(Boolean).length,
)

// ---------- Read (original flow) ----------
async function teachingData() {
  isLoading.value = true
  try {
    const { data, error } = await useHttp('/api/teaching/list', {
      method: 'POST',
      data: {
        Room: filters.Room || null,
        Time: filters.Time || null,
        Course: filters.Course || null,
      },
    })
    if (error.value) throw error.value
    teachingList.value = data.value ?? []
  } catch (err) {
    teachingList.value = []
    console.log('Failed to fetch teaching list:', err)
  } finally {
    isLoading.value = false
  }
}

const reloadTeachingList = teachingData

async function fetchList(url, target, options = {}) {
  try {
    const { data, error } = await useHttp(url, options)
    if (error.value) throw error.value
    target.value = data.value ?? []
  } catch (err) {
    console.log(`Unexpected error fetching ${url}:`, err)
  }
}

const resetFilters = () => {
  filters.Room = ''
  filters.Time = ''
  filters.Course = ''
}

watch(filters, teachingData)

onMounted(() =>
  Promise.all([
    teachingData(),
    fetchList('/api/course/list', courseList, { method: 'POST' }),
    fetchList('/api/room/list', roomList),
    fetchList('/api/time/list', timeList),
  ]),
)

// ---------- Create / Update ----------
const formOpen = ref(false)
const emptyForm = () => ({
  Id: null, Room: '', Time: '', Course: '',
})
const form = reactive(emptyForm())

const canSave = computed(
  () => form.Room && form.Time && form.Course,
)

function openForm(item) {
  Object.assign(form, emptyForm())
  if (item) {
    Object.assign(form, {
      Id: item.Id,
      Room: item.RoomId ?? item.Room ?? '',
      Time: item.TimeId ?? item.Time ?? '',
      Course: item.CourseId ?? item.Course ?? '',
    })
  }
  formOpen.value = true
}

async function mutate(url, payload, okMessage) {
  isSaving.value = true
  try {
    const { error } = await useHttp(url, {
      method: 'POST',
      data: payload,
    })
    if (error.value) throw error.value
    toast.add({ title: okMessage, color: 'success' })
    await teachingData()
    return true
  } catch (err) {
    console.log(`Request failed ${url}:`, err)
    toast.add({ title: t('something_went_wrong'), color: 'error' })
    return false
  } finally {
    isSaving.value = false
  }
}

async function saveForm() {
  if (!canSave.value) return
  const url = form.Id
    ? '/api/teaching/update'
    : '/api/teaching/create'
  const ok = await mutate(url, { ...form }, t('saved'))
  if (ok) formOpen.value = false
}

// ---------- Delete ----------
const deleteOpen = ref(false)
const deleteTarget = ref(null)

function askDelete(item) {
  deleteTarget.value = item
  deleteOpen.value = true
}

async function confirmDelete() {
  const ok = await mutate(
    '/api/teaching/delete',
    { Id: deleteTarget.value.Id },
    t('deleted'),
  )
  if (ok) deleteOpen.value = false
}

// ---------- Original modals ----------
const modals = reactive({
  score: false,
  list: false,
  attendance: false,
  time: false,
})
const modalMode = ref('')
const modalData = ref({})
const confirmMessage = 'Are you sure?'

const openModal = (key, mode) => {
  modalMode.value = mode
  modals[key] = true
}

const handleSave = (data) => {
  console.log('Saving data:', data)
  modals.score = false
}
</script>

<style lang="scss" scoped>
@use "@/assets/styles/rtytable.scss" as rtytable;

.filter-card {
  display: grid;
  grid-template-columns: repeat(3, 1fr) auto;
  gap: 0.75rem;
  align-items: center;
  padding: 1rem;
  border-radius: 0.75rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.form-field {
  display: grid;
  gap: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.form-select {
  width: 100%;
  padding: 0.6rem 2.25rem 0.6rem 0.875rem;
  font-size: 0.9rem;
  color: var(--ui-text);
  background-color: var(--ui-bg);
  border: 1px solid var(--ui-border-accented, var(--ui-border));
  border-radius: 0.5rem;
  color-scheme: light dark;
  transition: border-color 0.15s, box-shadow 0.15s;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg width='20' height='20' fill='none' stroke='%236366f1' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1rem;

  &:hover { border-color: var(--ui-primary); }

  &:focus {
    outline: none;
    border-color: var(--ui-primary);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-primary) 25%, transparent);
  }
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;

  th,
  td {
    padding: 0.75rem 1rem;
    text-align: left;
    white-space: nowrap;
  }

  thead th {
    font-weight: 600;
    font-size: 0.75rem;
    color: var(--ui-text-muted);
    border-bottom: 1px solid var(--ui-border);
  }

  tbody tr {
    border-bottom: 1px solid var(--ui-border);
    transition: background 0.15s;

    &:last-child { border-bottom: 0; }
    &:hover { background: var(--ui-bg-elevated); }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2.5rem 0;
  color: var(--ui-text-muted);
}
</style>