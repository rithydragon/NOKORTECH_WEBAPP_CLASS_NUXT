<template>
  <RTYHead :title="$t('student_list')" />
  <RPageWrapper>
    <RContent>
      <RTable ref="tblRef" :api="API" :columns="columns" @update:data="handleFilters">
        <template #headerApplyFilter>
          <RTblFilter @on-click="applyFilters" @on-open="resetDraft" @on-cancel="resetDraft">
            <div class="filter-grid">
              <RSelect v-model="draft.ClassId" :options="classOptions" value-key="value" :placeholder="$t('class')" />
              <RSelect v-model="draft.Gender" :options="genderOptions" :placeholder="$t('gender')" />
              <RSelect v-model="draft.StudentStatus" :options="statusOptions" :placeholder="$t('status')" />
              <UButton color="neutral" variant="ghost" icon="i-lucide-x" :label="$t('clear_all')" @click="clearDraft" />
            </div>
          </RTblFilter>
        </template>

        <template #headerRight>
          <UButton color="neutral" variant="outline" icon="i-lucide-download" :label="$t('export_as_excel')"
            :loading="isExporting" @click="exportExcel" />
          <UButton color="neutral" variant="outline" icon="i-lucide-upload" :label="$t('import')"
            @click="isImportOpen = true" />
          <UButton icon="i-lucide-plus" :label="$t('add_new')" @click="openForm()" />
        </template>

        <!-- <template #no="{ rowIndex }">{{ rowOffset + rowIndex + 1 }}</template> -->

        <template #avatar="{ rowData }">
          <RAvatar :src="rowData.ImagePath || ''" size="30" :gender="rowData.Gender" :active="rowData.StudentStatus" />
        </template>

        <template #gender="{ rowData }">
          <UBadge v-if="rowData.Gender" variant="subtle" :color="isFemale(rowData) ? 'secondary' : 'info'"
            :label="genderLabel(rowData.Gender)" />
        </template>

        <template #status="{ rowData }">
          <UBadge :color="rowData.StudentStatus === 1 ? 'success' : 'error'"
            :label="$t(rowData.StudentStatus === 1 ? 'active' : 'inactive')" />
        </template>

        <template #CreatedBy="{ rowData }">
          <div class="flex flex-col">
            <span>@{{ rowData.CreatedBy ? rowData.CreatedBy : '...' }}</span>
            <span class="color-sub-text">{{ rtydate(rowData.CreatedAt).format('MMM dd, yyyy HH:MM A') }}</span>
          </div>
        </template>

        <template #UpdatedBy="{ rowData }">
          <div class="flex flex-col">
            <span>@{{ rowData.UpdatedBy ? rowData.UpdatedBy : '...' }}</span>
            <span class="color-sub-text">{{ rtydate(rowData.UpdatedAt).format('MMM dd, yyyy hh:mm A') }}</span>
          </div>
        </template>

        <template #actions="{ rowData }">
          <RTblBtns :items="rowActions" @actionClick="(type) => rowHandlers[type]?.(rowData)" />
        </template>
      </RTable>
    </RContent>
  </RPageWrapper>

  <StudentImportModal v-model:open="isImportOpen" :classes="classOptions" @imported="tblRef?.reload(false)" />

  <RModal v-model="isFormOpen" :title="$t(form.Id ? 'edit' : 'add')" :dismissible="!isSaving">
      <UForm id="student-form" ref="formRef" :state="form" :validate="validate" class="form-grid" @submit="saveStudent">
        <UFormGroup name="StudentCode" :label="$t('code')" required>
          <RInput v-model="form.StudentCode" :disabled="!!form.Id"  class="w-full" />
        </UFormGroup>
        <UFormGroup name="ClassId" :label="$t('class')" required>
          <RSelect v-model="form.ClassId" :options="classOptions" value-key="value" class="w-full" />
        </UFormGroup>
        <UFormGroup name="StudentName" :label="$t('surname_name')" required>
          <RInput v-model.trim="form.StudentName" class="w-full" />
        </UFormGroup>
        <UFormGroup name="StudentNameEnglish" :label="$t('name_latin')" required>
          <RInput v-model.trim="form.StudentNameEnglish" class="w-full" />
        </UFormGroup>
        <UFormGroup name="Gender" :label="$t('gender')" required>
          <RSelect v-model="form.Gender" :options="genderOptions" class="w-full" />
        </UFormGroup>
        <UFormGroup name="StudentStatus" :label="$t('status')">
          <RSelect v-model="form.StudentStatus" :options="statusOptions" class="w-full" />
        </UFormGroup>
        <UFormGroup name="DOB" :label="$t('dob')">
          <RInput v-model="form.DOB" type="date" :max="today" class="w-full" />
        </UFormGroup>
        <UFormGroup name="POD" :label="$t('place_of_birth')">
          <RInput v-model="form.POD" class="w-full" />
        </UFormGroup>
        <UFormGroup name="StudentEmail" :label="$t('email')">
          <RInput v-model.trim="form.StudentEmail" type="email" class="w-full" />
        </UFormGroup>
        <UFormGroup name="StudentPhoneNumber" :label="$t('phone_number')">
          <RInput v-model.trim="form.StudentPhoneNumber" type="tel" class="w-full" />
        </UFormGroup>
        <UFormGroup name="StudentAddress" :label="$t('address')" class="form-grid__wide">
          <RTextarea v-model="form.StudentAddress" :rows="2" class="w-full" />
        </UFormGroup>
      </UForm>

    <template #footer>
        <UButton color="neutral" variant="outline" :label="$t('cancel')" :disabled="isSaving" @click="isFormOpen = false" />
        <UButton type="submit" form="student-form" :label="$t('save')" :loading="isSaving" />
    </template>
  </RModal>
</template>

<script setup>
import { exportStudents } from '~/utils/studentExcel'

definePageMeta({ layout: 'navbar', middleware: ['auth'], role: 'teacher' })

const { t } = useI18n()
const toast = useToast()
const confirm = useConfirmStore()
const queryParams = useQueryParams()

const API = { url: '/api/students/list', method: 'POST' }
const tblRef = ref()

async function request(url, data) {
  const { data: result, error } = await useHttp(url, { method: 'POST', data })
  if (error.value) throw error.value
  return result.value
}

const notifyError = error =>
  toast.add({ title: t('something_went_wrong'), description: error?.message ?? error?.Message, color: 'error' })

// ---------- Options ----------
const classList = ref([])
const classOptions = computed(() => classList.value.map(c => ({ value: c.Id, label: c.ClassName ?? c.Room })))
const genderLabel = value => t(String(value).toLowerCase())
const genderOptions = computed(() => ['MALE', 'FEMALE'].map(value => ({ value, label: genderLabel(value) })))
const statusOptions = computed(() => [{ value: 1, label: t('active') }, { value: 0, label: t('inactive') }])

onMounted(async () => {
  try {
    classList.value = await request('/api/class/class_list') ?? []
  } catch (error) {
    notifyError(error)
  }
})

// ---------- Table ----------
const columns = computed(() => [
  // { data: null, title: t('no_num'), render: '#no', className: 'min-width all' },
  { data: 'ImagePath', title: '', render: '#avatar', orderable: false, className: 'min-width all' },
  { data: 'StudentCode', title: t('student'), className: 'all' },
  { data: 'StudentName', title: t('surname_name'), className: 'all' },
  { data: 'StudentNameEnglish', title: t('name_latin'), className: 'min-tablet-p' },
  { data: 'Gender', title: t('gender'), render: '#gender', className: 'min-tablet-p' },
  { data: 'StudentStatus', title: t('status'), render: '#status' },
  { data: 'DOB', title: t('dob'), type: 'date', emptyText: '—', className: 'min-tablet-l' },
  {
    data: 'StudentPhoneNumber', title: t('phone_number'), emptyText: '—', className: 'min-tablet-l',
    format: value => formatPhoneNumber(value)
  },
  { data: 'CreatedBy', title: t('created_by'), className:'all' },
  { data: 'UpdatedBy', title: t('updated_by'), className:'all' },
])

// ---------- Filters ----------
const emptyFilters = () => ({ ClassId: undefined, Gender: undefined, StudentStatus: undefined })
const applied = reactive(emptyFilters())
const draft = reactive(emptyFilters())
const rowOffset = ref(0)

const resetDraft = () => Object.assign(draft, applied)
const clearDraft = () => Object.assign(draft, emptyFilters())

function applyFilters() {
  Object.assign(applied, draft)
  tblRef.value?.filter() // back to page 1 and fetch
}

let lastQuery = {} // search, sort and filters of the current view

// RTable emits its request body before sending it: add the filters by mutating it
function handleFilters(body) {
  for (const [key, value] of Object.entries(applied)) {
    if (value !== undefined) body[key] = value
  }
  lastQuery = { ...body }
  rowOffset.value = ((body.Pages ?? 1) - 1) * (body.Records ?? 0)
}

// ---------- Import / export ----------
const isImportOpen = ref(false)
const isExporting = ref(false)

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
const emptyForm = () => ({
  Id: null, StudentCode: '', ClassId: undefined, StudentName: '', StudentNameEnglish: '',
  Gender: undefined, StudentStatus: 1, DOB: '', POD: '', StudentEmail: '',Email:'',
  StudentPhoneNumber: '', StudentAddress: ''
})
const form = reactive(emptyForm())
const formRef = ref()
const isFormOpen = ref(false)
const isSaving = ref(false)
const today = new Date().toLocaleDateString('en-CA') // local YYYY-MM-DD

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
  const errors = ['StudentCode', 'ClassId', 'StudentName', 'StudentNameEnglish', 'Gender']
    .filter(name => !state[name])
    .map(name => ({ name, message: t('required_field') }))

  if (state.StudentEmail && !/^\S+@\S+\.\S+$/.test(state.StudentEmail)) {
    errors.push({ name: 'StudentEmail', message: t('invalid_email') })
  }
  return errors
}

async function saveStudent() {
  if (isSaving.value) return
  isSaving.value = true
  const { Id, ...fields } = form
  const payload = { ...fields, DOB: fields.DOB || null }
  try {
    await request(`/api/students/${Id ? 'update' : 'create'}`, Id ? { Id, ...payload } : payload)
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
    title: t('do_you_want_to_delete', { value: row.StudentCode }),
    // description: t('this_action_cannot_be_undone'),
    confirmText: t('delete'),
    onConfirm: async () => {
      try {
        const { data, error }  =  await useHttp(`/api/students/delete?Id=${row.Id}`,{ method: 'get'})
        if(error.value) throw error.value
        toast.add({ title: t('deleted'), color: 'success' })
        await tblRef.value?.reload()
      } catch (error) {
        notifyError(error)
      }
    }
  })
}

const isFemale = row => String(row.Gender).toUpperCase() === 'FEMALE'

const rowActions = [
  { label: 'view', type: 'view', icon: 'view' },
  { label: 'edit', type: 'edit', icon: 'edit' },
  { label: 'delete', type: 'delete', icon: 'delete' }
]
const rowHandlers = {
  view: row => queryParams('/student_list/view', row, 'view'),
  edit: openForm,
  delete: askDelete
}
</script>

<style lang="scss" scoped>
.filter-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
  gap: 0.75rem;
  padding: 0.75rem;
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