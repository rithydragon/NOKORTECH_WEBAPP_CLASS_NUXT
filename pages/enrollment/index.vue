<template>
  <RTYHead :title="$t('enrollment')" />
  <RPageWrapper>
    <RContent>
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">{{ $t('enrollment_list') }}</h1>
      </div>

      <RTable
        ref="dataTable"
        :api="{ url: `${API}/list`, method: 'POST' }"
        :columns="columns"
      >
        <template #headerRight>
          <RBtn type="add" color="add" :label="$t('new_enrollment')" icon="i-heroicons-plus" @click="openCreate" />
        </template>

        <template #filter="{ filters, update }">
          <div class="flex gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mt-4">
            <RSelect v-model="filters.Status" :options="statusOptions" :placeholder="$t('status')" @update:modelValue="update" />
          </div>
        </template>

        <template #StudentName="{ data }">
          <div class="flex items-center gap-2">
            <RAvatar size="30" :gender="data.StudentGender" :active="data.Status === 'Enrolled'" />
            <div class="flex flex-col">
              <span>{{ data.StudentName }}</span>
              <span class="color-sub-text text-xs">{{ data.StudentCode || '-' }}</span>
            </div>
          </div>
        </template>

        <template #CourseTitle="{ data }">
          <div class="flex flex-col">
            <span>{{ data.CourseTitle }}</span>
            <span class="color-sub-text text-xs">{{ data.CourseCode || '-' }}</span>
          </div>
        </template>

        <template #EnrolledDate="{ data }">
          {{ data.EnrolledDate ? rtydate(data.EnrolledDate).format('MMM dd, yyyy') : '-' }}
        </template>

        <template #Status="{ data }">
          <span class="status-badge" :class="`status-${(data.Status || 'Enrolled').toLowerCase()}`">
            {{ statusLabel(data.Status) }}
          </span>
        </template>

        <template #CreatedBy="{ data }">
          <div class="flex flex-col">
            <span>@{{ data.CreatedBy || '-' }}</span>
            <span class="color-sub-text text-xs">{{ formatDateTime(data.CreatedAt) }}</span>
          </div>
        </template>

        <template #UpdatedBy="{ data }">
          <div class="flex flex-col">
            <span>@{{ data.UpdatedBy || '-' }}</span>
            <span class="color-sub-text text-xs">{{ formatDateTime(data.UpdatedAt) }}</span>
          </div>
        </template>

        <template #actions="{ rowData }">
          <RTblBtns :items="rowActions" @actionClick="(action) => handleAction(action, rowData)" />
        </template>
      </RTable>

      <RSlideover v-model="isFormOpen" :title="isCreate ? $t('new_enrollment') : $t('edit_enrollment')">
        <div class="space-y-4">
          <UFormGroup v-if="!isCreate" :label="$t('enrollment_code')">
            <RInput :modelValue="model.Code" disabled />
          </UFormGroup>

          <UFormGroup :label="$t('student')" required>
            <RSelect v-model="model.StudentId" :options="studentOptions" :placeholder="$t('select_student')" searchable value-attribute="value" option-attribute="label" />
          </UFormGroup>

          <UFormGroup :label="$t('class')" required>
            <RSelect v-model="model.ClassId" :options="classOptions" :placeholder="$t('select_class')" searchable value-attribute="value" option-attribute="label" @update:modelValue="onClassChange" />
          </UFormGroup>

          <UFormGroup :label="$t('course')" required>
            <RSelect v-model="model.CourseId" :options="courseOptions" :placeholder="$t('select_course')" searchable value-attribute="value" option-attribute="label" />
          </UFormGroup>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UFormGroup :label="$t('enrolled_date')">
              <RInput v-model="model.EnrolledDate" type="date" />
            </UFormGroup>
            <UFormGroup :label="$t('status')">
              <RSelect v-model="model.Status" :options="statusOptions" value-attribute="value" option-attribute="label" />
            </UFormGroup>
          </div>

          <UFormGroup :label="$t('note')">
            <RTextarea v-model="model.Note" rows="3" />
          </UFormGroup>
        </div>

        <template #footer>
            <RBtn type="cancel" color="cancel" :label="$t('close')"  @click="isFormOpen = false"/>
            <RBtn type="save" color="save" :label="$t('save')" :diabled="submitting" @click="handleSubmit" />
        </template>
      </RSlideover>
    </RContent>
  </RPageWrapper>
</template>

<script setup>
import { useI18n } from '#imports'
const API = '/api/enrollment'

const { t } = useI18n()
const toast = useToast()
const confirm = useConfirmStore()

const dataTable = ref()
const isFormOpen = ref(false)
const isCreate = ref(true)
const submitting = ref(false)
const students = ref([])
const classes = ref([])
const courses = ref([])

// Local date; toISOString() would give the UTC day.
const today = () => new Date().toLocaleDateString('en-CA')

const emptyModel = () => ({
  Id: null, Code: '', StudentId: null, ClassId: null, CourseId: null,
  EnrolledDate: today(), Status: 'Enrolled', Note: '',
})
const model = ref(emptyModel())

const statusOptions = computed(() =>
  ['Enrolled', 'Completed', 'Dropped'].map((value) => ({ value, label: t(value.toLowerCase()) }))
)
const statusLabel = (status) => t((status || 'Enrolled').toLowerCase())
const formatDateTime = (value) => (value ? rtydate(value).format('MMM dd, yyyy hh:mm A') : '')

const studentOptions = computed(() =>
  students.value.map((s) => ({ value: s.Id, label: `${s.StudentCode || ''} - ${s.StudentName || ''}` }))
)
const classOptions = computed(() =>
  classes.value.map((c) => ({ value: c.Id, label: `${c.Code || ''} - ${c.CourseTitle || ''} (${c.Room || ''})` }))
)
const courseOptions = computed(() =>
  courses.value.map((c) => ({ value: c.Id, label: `${c.Code || ''} - ${c.Title || ''}` }))
)

const columns = [
  { data: 'EnrollmentCode', title: t('enrollment_code') ,className:'min-width all'},
  { data: 'StudentName', title: t('student') ,className:'min-width all'},
  { data: 'ClassCode', title: t('class')  ,className:'min-width'},
  { data: 'CourseTitle', title: t('course'),className:'min-width'},
  { data: 'EnrolledDate', title: t('enrolled_date'), slot: true,className:'min-width' },
  { data: 'Status', title: t('status'), slot: true,className:'all' },
  { data: 'CreatedBy', title: t('created_by'),className:'min-width'},
  { data: 'UpdatedBy', title: t('updated_by'),className:'min-width'},
]

const rowActions = ['edit', 'delete', 'view'].map((type) => ({ type, color: type, icon: type, disabled: false }))

const errorMessage = (error) => error.value?.data?.Message || error.value?.Message || t('save_error')

const loadOptions = async () => {
  const { data, error } = await useHttp(`${API}/options`, { method: 'POST' })
  if (error.value) {
    toast.add({ title: errorMessage(error), color: 'red' })
    return
  }
  const result = unref(data)
  students.value = result?.Students || []
  classes.value = result?.Classes || []
  courses.value = result?.Courses || []
}

const onClassChange = (classId) => {
  const selected = classes.value.find((c) => c.Id === classId)
  if (selected?.CourseId) model.value.CourseId = selected.CourseId
}

const openCreate = () => {
  isCreate.value = true
  model.value = emptyModel()
  isFormOpen.value = true
}

const openEdit = (row) => {
  isCreate.value = false
  model.value = {
    Id: row.Id,
    Code: row.EnrollmentCode || '',
    StudentId: row.StudentId,
    ClassId: row.ClassId,
    CourseId: row.CourseId,
    EnrolledDate: row.EnrolledDate?.substring(0, 10) || '',
    Status: row.Status || 'Enrolled',
    Note: row.Note || '',
  }
  isFormOpen.value = true
}

// Only the Id travels in the URL; the info page loads fresh data itself.
const openInfo = (row) => {
  const param = queryParams('enrollment',{ Id: row.Id } )
  navigateTo(localePath(`/enrollment/info${param}`))
}

const reloadTable = async () => {
  dataTable.value?.reload?.()
}

const handleSubmit = async () => {
  const { StudentId, ClassId, CourseId } = model.value
  if (!StudentId || !ClassId || !CourseId) {
    toast.add({ title: t('fill_required_fields'), color: 'orange' })
    return
  }

  submitting.value = true
  try {
    const { error } = await useHttp(`${API}/${isCreate.value ? 'create' : 'update'}`, { method: 'POST', data: model.value })
    if (error.value) {
      toast.add({ title: errorMessage(error), color: 'red' })
      return
    }
    isFormOpen.value = false
    toast.add({ title: t(isCreate.value ? 'enrollment_created_successfully' : 'enrollment_updated_successfully') })
    await reloadTable()
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (row) => {
  confirm.show({
    type: 'delete',
    message: t('do_you_want_to_delete', { value: `<b class='font-semi-bold'> ${row.EnrollmentCode || row.StudentName || ''}</b>` }),
    // description: t('this_action_cannot_be_undone'),
    confirmText: t('delete'),
    onConfirm: async () => {
      const { error } = await useHttp(`${API}/delete?Id=${row.Id}`)
      if (error.value) {
        toast.add({ title: errorMessage(error), color: 'red' })
        return
      }
      toast.add({ title: t('enrollment_deleted_successfully'), color: 'green' })
      await reloadTable()
    },
  })
}

const handleAction = (type, row) => ({ edit: openEdit, delete: confirmDelete, view: openInfo })[type]?.(row)

onMounted(loadOptions)

definePageMeta({ layout: 'navbar', middleware: 'auth' })
</script>

<style lang="scss">
.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  color: #fff;

  &.status-enrolled { background-color: #047857; }
  &.status-completed { background-color: #1d4ed8; }
  &.status-dropped { background-color: #b91c1c; }
}
</style>