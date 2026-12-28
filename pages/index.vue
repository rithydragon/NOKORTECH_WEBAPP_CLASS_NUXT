<template>
  <RTYHead
    :title="$t('home_page')"
    description="Welcome to our website"
    :keywords="['website', 'nuxt']"
  />
  <RPageWrapper>
    <RContent>
      <RTable ref="tblRef" :api="listApi" :columns="columns" :options="{ paging: false }" @update:data="handleFilters" @update:data-src="onRows">
        <template #headerApplyFilter>
          <RTblFilter @on-click="onApplyFilter" @on-cancel="resetDraft" @on-open="resetDraft">
            <section class="rty-card filter-card mt-4">
              <RSelect v-model="draft.Room" :options="roomList" value-attribute="ID"
                option-attribute="ROOM_NAME" :placeholder="$t('select_room')" searchable clearable />
              <RSelect v-model="draft.Time" :options="timeList" value-attribute="ID"
                option-attribute="TIME_SLOT" :placeholder="$t('select_time')" clearable />
              <RSelect v-model="draft.Course" :options="courseOptions" value-attribute="Id"
                :placeholder="$t('select_course')" searchable clearable />
            </section>
          </RTblFilter>
        </template>

        <template #headerCenter>
          <RTblChip :model-value="chips" @on-remove="removeFilter" />
        </template>

        <template #headerRight>
          <span v-if="recordCount !== null" class="self-center text-sm">
            {{ recordCount }} {{ $t('record') }}
          </span>
          <RBtns :data="actions" @click="(type,data) => openModal(type,data)" />
        </template>

        <template #title="{ rowData }">
          <span>{{ tBy({km:rowData.CourseTitle , en: rowData.CourseTitleEnglish}) }}</span>
        </template>

        <template #actions="{ rowData }">
          <RTblBtns :items="rowActions" @actionClick="(action) => handleAction(action, rowData)" />
        </template>
      </RTable>

      <RModal v-model="formOpen" :title="form.Id ? $t('edit') : $t('add')" maxWidth="480px" maxHeight="600px">
        <div class="grid gap-4">
          <RSelect v-model="form.Room" :label="$t('room')" :options="roomList" value-attribute="ID"
            option-attribute="ROOM_NAME" :placeholder="$t('select_room')" searchable />
          <RSelect v-model="form.Time" :label="$t('time')" :options="timeList" value-attribute="ID"
            option-attribute="TIME_SLOT" :placeholder="$t('select_time')" />
          <RSelect v-model="form.Course" :label="$t('subject')" :options="courseOptions" value-attribute="Id"
            :placeholder="$t('select_course')" searchable />
        </div>

        <template #footer>
          <RBtn type="cancel" color="cancel" variant="outline" :label="$t('cancel')" @click="formOpen = false" />
          <RBtn type="save" color="save" icon="i-lucide-save" :label="$t('save')" :loading="isSaving" :disabled="!canSave" @click="saveForm" />
        </template>
      </RModal>
    </RContent>
  </RPageWrapper>

  <StudentScoreEntryModal v-model="modals.score" />
  <StudentListModal v-model="modals.student" />
  <StudentAttendanceModal v-model="modals.attendance" />
  <TimeScheduleModal v-model="modals.time" />
</template>

<script setup>
definePageMeta({
  layout: 'navbar',
  middleware: 'auth',
  pageTitle: 'RITHTHY'
})

const { t } = useI18n()
const toast = useToast()
const confirm = useConfirmStore()

// ---------- Lookups ----------
const courseList = ref([])
const roomList = ref([])
const timeList = ref([])

const courseOptions = computed(() =>
  courseList.value.map(c => ({ Id: c.Id, label: tBy({ en: c.Title, km: c.EnglishTitle }) }))
)

async function fetchList(url, target, options) {
  try {
    const { data, error } = await useHttp(url, options)
    if (error.value) throw error.value
    target.value = data.value ?? []
  } catch (err) {
    console.error(`Failed to fetch ${url}:`, err)
  }
}

onMounted( async () => await Promise.all([
  fetchList('/api/course/list', courseList, { method: 'POST' }),
  fetchList('/api/room/list', roomList),
  fetchList('/api/time/list', timeList)
]))

// ---------- Table ----------
const tblRef = ref()
const emptyFilters = () => ({ Room: null, Time: null, Course: null })
const filters = reactive(emptyFilters()) // applied: sent to the API
const draft = reactive(emptyFilters()) // being edited in the filter panel
const recordCount = ref(null)

const listApi = computed(() => ({
  url: '/api/teaching/list',
  method: 'POST',
}))

const reloadTable = () => tblRef.value?.reload()

// discard unapplied edits when the panel opens or is cancelled
const resetDraft = () => Object.assign(draft, filters)

async function onApplyFilter() {
  Object.assign(filters, draft)
  tblRef.value?.filter() // forces a new request from page 1
  await reloadTable()
}

// emitted by RTable after it loads; assumes the payload is the array of rows
function _handleFilters(rows) {
  Object.assign(filters, draft)
  recordCount.value = Array.isArray(rows) ? rows.length : null
}
// runs after each successful fetch
const onRows = rows => (recordCount.value = Array.isArray(rows) ? rows.length : null)

// add the applied filters to the outgoing body (null = no filter)
const handleFilters = body => Object.assign(body, filters)

const columns = computed(() => [
  { data: 'CourseTitle', title: t('title'), render: '#title' , className: 'min-width all' },
  { data: 'RoomName', title: t('room'), className: 'min-width all' },
  { data: 'BatchName', title: t('batch'), className: 'min-width all' },
  { data: 'Duration', title: t('time'), className: 'min-width', render: '#time', cellClass: 'truncate max-w-[200px]' },
  { data: 'AcademicCode', title: t('academic'), className: 'min-width' },
  { data: 'SemesterName', title: t('semister'), className: 'min-width' }
])

const rowActions = [
  { label: 'edit', type: 'edit', icon: 'edit' ,color:'edit'},
  { label: 'delete', type: 'delete', icon: 'delete',color:'delete' },
  { label: 'view', type: 'view', icon: 'view',color:'view' }
]
// built from the applied filters only, so unapplied edits never show
const chips = computed(() => {
  const sources = [
    ['Room', 'i-lucide-door-open', roomList.value, 'ID', 'ROOM_NAME'],
    ['Time', 'i-lucide-clock', timeList.value, 'ID', 'TIME_SLOT'],
    ['Course', 'i-lucide-book-open', courseOptions.value, 'Id', 'label']
  ]

  return sources
    .filter(([key]) => filters[key] != null)
    .map(([key, icon, list, id, label]) => ({
      key,
      icon,
      value: list.find(o => o[id] === filters[key])?.[label] ?? String(filters[key])
    }))
})

function removeFilter({ key }) {
  filters[key] = null
  resetDraft() // keep the filter panel in sync
  tblRef.value?.filter()
}
const rowHandlers = {
  edit: row => openForm(row),
  delete: row => askDelete(row)
  // view: not implemented yet
}
const handleAction = (type, row) => rowHandlers[type]?.(row)

// ---------- Feature modals ----------
const actions = [
  { type: 'score', color:'save', label: t('score_entry'), icon: 'i-lucide-pencil-line' },
  { type: 'attendance',color:'approve', label: t('attendance_entry'), icon: 'i-lucide-user-check' },
  { type: 'time',color:'change', label: t('time_record'), icon: 'i-lucide-calendar-clock' },
  { type: 'add',color:'add', label: t('add'), icon: 'i-lucide-calendar-clock' }
]

const modals = reactive({ score: false, student: false, attendance: false, time: false })

function openModal(type, data) {
  for (const key in modals) modals[key] = key === type
  if(type=='add') openForm()
}

// ---------- Create / update ----------
const formOpen = ref(false)
const isSaving = ref(false)
const emptyForm = () => ({ Id: null, Room: null, Time: null, Course: null })
const form = reactive(emptyForm())

const canSave = computed(() => [form.Room, form.Time, form.Course].every(v => v !== null && v !== ''))

function openForm(row) {
  Object.assign(form, emptyForm(), row && {
    Id: row.Id,
    Room: row.RoomId ?? row.Room ?? null,
    Time: row.TimeId ?? row.Time ?? null,
    Course: row.CourseId ?? row.Course ?? null
  })
  formOpen.value = true
}

async function mutate(url, payload, okMessage) {
  isSaving.value = true
  try {
    const { error } = await useHttp(url, { method: 'POST', data: payload })
    if (error.value) throw error.value
    toast.add({ title: okMessage, color: 'green' })
    await reloadTable()
    return true
  } catch (err) {
    console.error(`Request failed ${url}:`, err)
    toast.add({ title: t('something_went_wrong'), color: 'red' })
    return false
  } finally {
    isSaving.value = false
  }
}

async function saveForm() {
  if (!canSave.value || isSaving.value) return
  const url = form.Id ? '/api/teaching/update' : '/api/teaching/create'
  if (await mutate(url, { ...form }, t('saved'))) formOpen.value = false
}

// ---------- Delete ----------
function askDelete(row) {
  confirm.show({
    type: 'delete',
    message: t('do_you_want_to_delete_', { value: row.CourseTitle || '...' }),
    confirmText: t('delete'),
    onConfirm: async () => {
      try{
        const { data, error } = await useHttp('/api/teaching/delete', { data: {Id: row.Id} })
        if(error.value) throw error.value
        await reloadTable()
      }catch(e){
        useToast().add({title:e?.Message || 'Error deleted!',color:'red'})
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.filter-card {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  align-items: center;
  padding: 1rem;
  border-radius: 0.75rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}
</style>