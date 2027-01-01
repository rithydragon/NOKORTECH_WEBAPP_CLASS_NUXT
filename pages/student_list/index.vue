<template>
  <RTYHead :title="$t('student_list')" />
  <RPageWrapper>
      <RTable ref="tblRef" :api="API" :columns="columns" @update:data="handleFilters">
        <template #headerApplyFilter>
          <RTblFilter @on-click="applyFilters" @on-open="resetDraft" @on-cancel="resetDraft">
            <div class="filter-grid">
              <RSelect v-model="draft.ClassId" :options="classOptions" :label="$t('class')" searchable />
              <RSelect v-model="draft.Gender" :options="genderOptions" :label="$t('gender')" />
              <RSelect v-model="draft.Status" :options="statusOptions" :label="$t('status')" />
              <UButton color="neutral" variant="ghost" icon="i-lucide-x" :label="$t('clear_all')" @click="clearDraft" />
            </div>
          </RTblFilter>
        </template>
        <template #headerCenter>
          <RTblChip :model-value="chips" @on-remove="removeFilter" />
        </template>

        <template #headerRight>
          <RBtns :data="actionBtns" />
        </template>

        <template #avatar="{ rowData }">
          <div class="flex flex-row items-center gap-2">
            <RAvatar :src="rowData.ImagePath || ''" size="30" :gender="rowData.Gender" :active="rowData.Status" />
            <div class="flex flex-col justify-center">
              <span>{{ tBy({km:rowData.Name,en:rowData.NameEnglish}) }}</span>
              <span class="color-sub-text">{{ rowData.Code ? rowData.Code : rowData.Code }}</span>
            </div>
          </div>
        </template>

        <template #gender="{ rowData }">
          <UBadge v-if="rowData.Gender" variant="subtle" :color="isFemale(rowData) ? 'secondary' : 'info'"
            :label="genderLabel(rowData.Gender)" />
        </template>

        <template #status="{ rowData }">
          <UBadge variant="subtle" :color="rowData.Status === 1 ? 'success' : 'error'"
            :label="$t(rowData.Status === 1 ? 'active' : 'inactive')" />
        </template>

        <template v-for="audit in AUDITS" :key="audit.slot" #[audit.slot]="{ rowData }">
          <div class="flex flex-col">
            <span>@{{ rowData[audit.by] || '...' }}</span>
            <span class="color-sub-text">{{ formatDateTime(rowData[audit.at]) }}</span>
          </div>
        </template>

        <template #actions="{ rowData }">
          <RTblBtns :items="rowActions" @actionClick="(type) => rowHandlers[type]?.(rowData)" />
        </template>
      </RTable>
  </RPageWrapper>

  <StudentImportModal v-model:open="isImportOpen" :classes="classOptions" @imported="tblRef?.reload(false)" />

  <RSlideover v-model="isFormOpen" :title="$t(form.Id ? 'edit' : 'add')" :prevent-close="isSaving">
    <UForm ref="formRef" :state="form" :validate="validate" class="form-grid" @submit="saveStudent">
      <RInput v-model="form.Code" name="Code" :label="$t('code')" :disabled="!!form.Id" required />
      <RSelect v-model="form.ClassId" name="ClassId" :label="$t('class')" :options="classOptions" searchable required />
      <RInput v-model.trim="form.Name" name="Name" :label="$t('surname_name')" required />
      <RInput v-model.trim="form.NameEnglish" name="NameEnglish" :label="$t('name_latin')" required />
      <RSelect v-model="form.Gender" name="Gender" :label="$t('gender')" :options="genderOptions" required />
      <RSelect v-model="form.Status" name="Status" :label="$t('status')" :options="statusOptions" />
      <RInput v-model="form.DOB" name="DOB" type="date" :max="today" :label="$t('dob')" />
      <RInput v-model="form.POD" name="POD" :label="$t('place_of_birth')" />
      <RInput v-model.trim="form.Email" name="Email" type="email" :label="$t('email')" />
      <RInput v-model.trim="form.PhoneNumber" name="PhoneNumber" type="tel" :label="$t('phone_number')" />
      <RTextarea v-model="form.Address" name="Address" :label="$t('address')" :rows="2"
        class="form-grid__wide" />
    </UForm>

    <template #footer>
      <RBtn type="cancel" color="cancel" variant="outline" :label="$t('cancel')" :disabled="isSaving"
        @click="isFormOpen = false" />
      <RBtn type="save" :label="$t('save')" :loading="isSaving" @click="formRef?.submit()" />
    </template>
  </RSlideover>
</template>

<script setup>
import { exportStudents } from '~/utils/studentExcel'

definePageMeta({ layout: 'navbar', middleware: ['auth'], role: 'teacher' })

const { t } = useI18n()
const toast = useToast()
const confirm = useConfirmStore()

const API = { url: '/api/students/list', method: 'POST' }
const tblRef = ref()

async function request(url, data, method = 'POST') {
  const { data:result, error } = await useHttp(url, { method, data })
  if (error.value) throw error.value
  return result.value
} 

const notifyError = error =>
  toast.add({ title: t('something_went_wrong'), description: error?.message ?? error?.Message, color: 'error' })

// ---------- Options ----------
const classList = ref([])
const classOptions = computed(() => classList.value.map(c => ({ value: c.Id, label: c.ClassName ?? c.Room })))
const genderLabel = value => t(String(value).toLowerCase())
const genderOptions = computed(() => ['male', 'female'].map(value => ({ value, label: genderLabel(value) })))
const statusOptions = computed(() => [{ value: 1, label: t('active') }, { value: 0, label: t('inactive') }])

onMounted(async () => {
  try {
    classList.value = await request('/api/class/list') ?? []
  } catch (error) {
    notifyError(error)
  }
})

// ---------- Table ----------
const AUDITS = [
  { slot: 'CreatedBy', by: 'CreatedBy', at: 'CreatedAt', title: 'created_by' },
  { slot: 'UpdatedBy', by: 'UpdatedBy', at: 'UpdatedAt', title: 'updated_by' }
]
const formatDateTime = value => (value ? rtydate(value).format('MMM dd, yyyy hh:mm A') : '—')
const isFemale = row => String(row.Gender).toUpperCase() === 'FEMALE'

const columns = computed(() => [
  { data: 'ImagePath', title: '', render: '#avatar', orderable: false, className: 'min-width all' },
  { data: 'Gender', title: t('gender'), render: '#gender', className: 'min-width' },
  { data: 'Status', title: t('status'), render: '#status' },
  { data: 'DOB', title: t('dob'), type: 'date', emptyText: '—' },
  {
    data: 'PhoneNumber', title: t('phone_number'), emptyText: '—', className: 'all',
    format: value => formatPhoneNumber(value)
  },
  // custom cells need `render: '#slotName'`
  ...AUDITS.map(a => ({ data: a.by, title: t(a.title), render: `#${a.slot}`, className: 'min-width' }))
])

// ---------- Filters ----------
const emptyFilters = () => ({ ClassId: null, Gender: null, Status: null })
const applied = reactive(emptyFilters())
const draft = reactive(emptyFilters())
let lastQuery = {} // search, sort and filters of the current view

const resetDraft = () => Object.assign(draft, applied)
const clearDraft = () => Object.assign(draft, emptyFilters())

function applyFilters() {
  Object.assign(applied, draft)
  tblRef.value?.filter() // back to page 1 and fetch
}

// RTable emits its request body before sending it: add the filters by mutating it
function handleFilters(body) {
  for (const [key, value] of Object.entries(applied)) {
    if (value != null) body[key] = value // keeps Status 0
  }
  lastQuery = { ...body }
}
// built from the applied filters only, so unapplied edits never show
const chips = computed(() => {
  const sources = [
    ['ClassId', 'i-lucide-door-open', classOptions.value, 'ClassId', 'ClassName'],
    ['Gender', 'i-lucide-clock', genderOptions.value, 'Gender', 'Gender'],
    ['Status', 'i-lucide-book-open', statusOptions.value, 'Status', 'Status']
  ]

  const chip =  sources
    .filter(([key]) => applied[key] != null)
    .map(([key, icon, list, id, label]) => ({
      key,
      icon,
      value: list.find(o => o[id] === applied[key])?.[label] ?? String(applied[key])
    }))
  console.log("chip apply ------- ", chip)
  return chip
})

function removeFilter({ key }) {
  applied[key] = null
  resetDraft() // keep the filter panel in sync
  tblRef.value?.filter()
}
// ---------- Import / export ----------
const isImportOpen = ref(false)
const isExporting = ref(false)
const actionBtns = [
  { type:'save', color:'save', label:t('export_as_excel'), variant:'outline' ,icon:'i-lucide-download',loading:isExporting.value, click:(type,data) => exportExcel},
  { type:'edit', color:'edit', label:t('import'), variant:'outline' ,icon:'i-lucide-upload',click: () => isImportOpen.value = true },
  { type:'add', color:'add', label:t('add_new') ,icon:'i-lucide-plus',click: () => openForm()},
]

// read every matching record in batches, not only the visible page
async function fetchAll(batchSize = 500) {
  const rows = []
  for (let page = 1; page <= 200; page++) {
    const batch = await request(API.url, { ...lastQuery, Pages: page, Records: batchSize }) ?? []
    rows.push(...batch)
    if (!batch.length || rows.length >= (batch[0].TotalRecord ?? 0)) break
  }
  return rows
}

async function exportExcel() {
  isExporting.value = true
  try {
    await exportStudents(await fetchAll())
  } catch (error) {
    notifyError(error)
  } finally {
    isExporting.value = false
  }
}

// ---------- Create / update ----------
const today = new Date().toLocaleDateString('en-CA') // local YYYY-MM-DD
const emptyForm = () => ({
  Id: null, Code: '', ClassId: null, Name: '', NameEnglish: '',
  Gender: null, Status: 1, DOB: today, POD: '', Email: '',
  PhoneNumber: '', Address: ''
})
const form = reactive(emptyForm())
const formRef = ref()
const isFormOpen = ref(false)
const isSaving = ref(false)

function openForm(row) {  
  const values = emptyForm()
  if (row) {
    for (const key in values) values[key] = row[key] ?? values[key]
    values.DOB = row.DOB?.slice(0, 10) ?? ''
  }
  Object.assign(form, values)
  isFormOpen.value = true
}

function validate(state) {
  // `path` is read by Nuxt UI 2, `name` by Nuxt UI 4
  const issue = (field, key) => ({ path: field, name: field, message: t(key) })

  const errors = ['Code', 'ClassId', 'Name', 'NameEnglish', 'Gender']
    .filter(field => !state[field])
    .map(field => issue(field, 'required_field'))

  if (state.Email && !/^\S+@\S+\.\S+$/.test(state.Email)) {
    errors.push(issue('Email', 'invalid_email'))
  }
  return errors
}

async function saveStudent() {
  if (isSaving.value) return
  isSaving.value = true
  const { Id, ...fields } = form
  const payload = { ...fields, DOB: fields.DOB || null }
  try {
    const result = await request(`/api/students/${Id ? 'update' : 'create'}`, Id ? { Id, ...payload } : payload)
    if(!result) throw result?.Message
    toast.add({ title: t('saved'), color: 'success' })
    isFormOpen.value = false
    await tblRef.value?.reload(!!Id) // a new record: go to page 1
  } catch (error) {
    notifyError(error)
  } finally {
    isSaving.value = false
  }
}

// ---------- View / delete ----------
function askDelete(row) {
  confirm.show({
    type: 'delete',
    message: t('do_you_want_to_delete', { value: row.Code }),
    confirmText: t('delete'),
    onConfirm: async () => {
      try {
        await request(`/api/students/delete?Id=${row.Id}`, undefined, 'GET')
        toast.add({ title: t('deleted'), color: 'success' })
        await tblRef.value?.reload()
      } catch (error) {
        notifyError(error)
      }
    }
  })
}

const rowActions = ['view', 'edit', 'delete'].map(type => ({ type, label: type, icon: type, color: type }))
const rowHandlers = {
  view: row => queryParams('/student_list/view', row, 'view'),
  edit: openForm,
  delete: askDelete
}
</script>

<style lang="scss" scoped>
.filter-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(100px, 1fr)) auto;
  align-items: center;
  gap: 0.875rem;
  padding: 1rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;

  &__wide { grid-column: 1 / -1; }
}

@media (max-width: 640px) {
  .filter-grid,
  .form-grid { grid-template-columns: 1fr; }
}
</style>