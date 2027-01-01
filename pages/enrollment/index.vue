<template>
  <RTYHead :title="$t('enrollment')" />
  <RPageWrapper>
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

        <template #Student="{ rowData }">
          <div class="flex items-center gap-2">
            <RAvatar size="s" :active="rowData.Status === 'Enrolled'" />
            <div class="flex flex-col">
              <span>{{ tBy({km:rowData.StudentName,en:rowData.StudentNameEnglish}) }}</span>
              <span class="color-sub-text text-xs">{{ rowData.StudentCode || '-' }}</span>
            </div>
          </div>
        </template>

        <template #Course="{ rowData }">
          <div class="flex flex-col">
            <span>{{ tBy({km:rowData.CourseTitle,en:rowData.CourseTitleEnglish}) }}</span>
            <span class="color-sub-text text-xs">{{ rowData.CourseCode || '-' }}</span>
          </div>
        </template>

        <template #EnrolledDate="{ rowData }">
          {{ rowData.EnrolledDate ? rtydate(rowData.EnrolledDate).format('MMM dd, yyyy') : '-' }}
        </template>

        <template #Status="{ rowData }">
          <span class="status-badge" :class="`status-${(rowData.Status || 'Enrolled').toLowerCase()}`">
            {{ statusLabel(rowData?.Status) }}
          </span>
        </template>

        <template #CreatedBy="{ rowData }">
          <div class="flex flex-col">
            <span>@{{ rowData.CreatedBy || '-' }}</span>
            <span class="color-sub-text text-xs">{{ formatDateTime(rowData.CreatedAt) }}</span>
          </div>
        </template>

        <template #UpdatedBy="{ rowData }">
          <div class="flex flex-col">
            <span>@{{ rowData.UpdatedBy || '-' }}</span>
            <span class="color-sub-text text-xs">{{ formatDateTime(rowData.UpdatedAt) }}</span>
          </div>
        </template>

        <template #actions="{ rowData }">
          <RTblBtns :items="rowActions" @actionClick="(action) => handleAction(action, rowData)" />
        </template>
      </RTable>
      <RSlideover v-model="isFormOpen" :title="isCreate ? $t('new_enrollment') : $t('edit_enrollment')">
        <div class="space-y-4">
          <RFormGroup v-if="!isCreate" :label="$t('enrollment_code')">
            <RInput :modelValue="model.Code" disabled />
          </RFormGroup>

          <RFormGroup :label="$t('student')" required>
            <RSelect v-model="model.StudentId" :options="studentOptions" :placeholder="$t('select_student')" searchable value-attribute="value" option-attribute="label" />
          </RFormGroup>

          <RFormGroup :label="$t('class')" required>
            <RSelect v-model="model.ClassId" :options="classOptions" :placeholder="$t('select_class')" searchable value-attribute="value" option-attribute="label" @update:modelValue="onClassChange" />
          </RFormGroup>

          <RFormGroup :label="$t('course')" required>
            <RSelect v-model="model.CourseId" :options="courseOptions" :placeholder="$t('select_course')" searchable value-attribute="value" option-attribute="label" />
          </RFormGroup>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <RFormGroup :label="$t('enrolled_date')">
              <RInput v-model="model.EnrolledDate" type="date" />
            </RFormGroup>
            <RFormGroup :label="$t('status')">
              <RSelect v-model="model.Status" :options="statusOptions" value-attribute="value" option-attribute="label" />
            </RFormGroup>
          </div>

          <RFormGroup :label="$t('note')">
            <RTextarea v-model="model.Description" rows="3" />
          </RFormGroup>
        </div>

        <template #footer>
            <RBtn type="cancel" color="cancel" :label="$t('close')"  @click="isFormOpen = false"/>
            <RBtn type="save" color="save" :label="$t('save')" :diabled="submitting" @click="handleSubmit" />
        </template>
      </RSlideover>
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
  EnrolledDate: today(), Status: 'Enrolled', Description: '',
})
const model = ref(emptyModel())

const statusOptions = computed(() =>
  ['Enrolled', 'Completed', 'Dropped'].map((value) => ({ value, label: t(value.toLowerCase()) }))
)
const statusLabel = (status) => t((status || 'Enrolled').toLowerCase())
const formatDateTime = (value) => (value ? rtydate(value).format('MMM dd, yyyy hh:mm A') : '')

const studentOptions = computed(() =>
  students.value.map((s) => ({ value: s.Id, label: `${s.StudentCode || ''} - ${tBy({km:s.StudentName,en:s.StudentNameEnglish}) || ''}` }))
)
const classOptions = computed(() =>
  classes.value.map((c) => ({ value: c.Id, label: `${c.Code || ''} - ${tBy({km:c.CourseTitle, en:c.CourseTitleEnglish}) || ''} (${c.Room || ''})` }))
)
const courseOptions = computed(() =>
  courses.value?.map((c) => ({ value: c.Id, label: `${c.Code || ''} - ${tBy({km:c.Title,en:c.TitleEnglish}) || ''}` }))
)

const columns = [
  { data: 'StudentName', title: t('student'),render:"#Student" ,className:'min-width all'},
  { data: 'EnrollmentCode', title: t('enrollment_code') ,className:'min-width all'},
  { data: 'ClassCode', title: t('class') ,className:'min-width'},
  { data: 'CourseTitle', title: t('course'),render:"#Course", className:'min-width'},
  { data: 'EnrolledDate', title: t('enrolled_date'), render:"#EnrolledDate",className:'min-width' },
  { data: 'Status', title: t('status'), render:"#Status",className:'min-width' },
  { data: 'Description', title: t('note'),className:'all' },
  { data: 'CreatedBy', title: t('created_by'),render:"#CreatedBy",className:'min-width'},
  { data: 'UpdatedBy', title: t('updated_by'),render:"#UpdatedBy",className:'min-width'},
]

const rowActions = ['edit', 'delete', 'view'].map((type) => ({ type, color: type, icon: type, disabled: false }))

const errorMessage = (error) => error?.Message || t('save_error')

const loadOptions = async () => {
  try{
    const { data, error } = await useHttp(`${API}/options`, { method: 'POST' })
    if (error.value) throw error.value
    const result = unref(data)
    students.value = result?.Students || []
    classes.value = result?.Classes || []
    courses.value = result?.Courses || []
  } catch(e){
    toast.add({ title: errorMessage(e), color: 'red' })
  }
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
    Description: row.Description || '',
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
    const { data,error } = await useHttp(`${API}/${isCreate.value ? 'create' : 'update'}`, { method: 'POST', data: model.value })
    if (error.value) throw error.value
    isFormOpen.value = false
    toast.add({ title: t(isCreate.value ? 'enrollment_created_successfully' : 'enrollment_updated_successfully') })
    await reloadTable()
    submitting.value = false
  } catch(e){
    toast.add({ title: e, color: 'red' })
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
        toast.add({ title: errorMessage(error.value), color: 'red' })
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