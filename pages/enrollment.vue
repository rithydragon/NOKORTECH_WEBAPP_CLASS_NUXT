<template>
  <RTYHead :title="$t('enrollment')" />
  <RTPageWrapper>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">{{ $t('enrollment_list') }}</h1>
      <UButton :label="$t('new_enrollment')" icon="i-heroicons-plus" class="rounded-[12px]" @click="actionClickCreate" />
    </div>

    <RTYTable
      ref="dataTable"
      :api="{ url: '/api/enrollment/list', method: 'POST' }"
      :columns="columns"
      :options="{ pagination: true, tblBorder: true, scrollHeight: '500px' }"
      @reload="fetchData"
      @loaded="handleDataLoaded"
      @error="handleError"
    >
      <template #headerRight>
        <UButton :label="$t('new_enrollment')" icon="i-heroicons-plus" @click="actionClickCreate" />
      </template>

      <template #filter="{ filters, update }">
        <div class="flex gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mt-4">
          <USelect v-model="filters.status" :options="statusOptions" :placeholder="$t('status')" @update:modelValue="update" />
        </div>
      </template>

      <template #StudentName="{ data }">
        <div class="flex items-center gap-2">
          <RTYAvatar size="30" :gender="data?.StudentGender" :active="data?.Status === 'Enrolled'" />
          <div class="flex flex-col">
            <span>{{ data.StudentName }}</span>
            <span class="color-sub-text text-xs">{{ data.StudentCode || '-' }}</span>
          </div>
        </div>
      </template>

      <template #CourseTitle="{ data }">
        <div class="flex flex-col">
          <span>{{ data.CourseTitle }}</span>
          <span class="color-sub-text text-xs">{{ data.CourseCode || '...' }}</span>
        </div>
      </template>

      <template #EnrolledDate="{ data }">
        <span>{{ data.EnrolledDate ? rtydate(data.EnrolledDate).format('MMM dd, yyyy') : '-' }}</span>
      </template>

      <template #Status="{ data }">
        <span class="status-badge" :class="getStatusClass(data.Status)">
          {{ getStatusLabel(data.Status) }}
        </span>
      </template>

      <template #CreatedBy="{ data }">
        <div class="flex flex-col">
          <span>{{ data.CreatedBy || '...' }}</span>
          <span class="color-sub-text text-xs">{{ data.CreatedDate ? rtydate(data.CreatedDate).format('MMM dd, yyyy hh:mm A') : '' }}</span>
        </div>
      </template>

      <template #UpdatedBy="{ data }">
        <div class="flex flex-col">
          <span>{{ data.UpdatedBy || '-' }}</span>
        </div>
      </template>

      <template #actions="{ data }">
        <RTYTblBtn :actions="btnAction" @onClick="(action) => handleAction(action, data)" />
      </template>
    </RTYTable>

    <!-- Create/Edit Slideover -->
    <RTSlideover v-model="isSlideoverOpen" :title="isCreate ? $t('new_enrollment') : $t('edit_enrollment')">
      <div class="space-y-4">
        <UFormGroup v-if="!isCreate" :label="$t('enrollment_code')">
          <UInput v-model="model.Code" disabled />
        </UFormGroup>

        <UFormGroup :label="$t('student')" required>
          <USelect
            v-model="model.StudentId"
            :options="studentOptions"
            :placeholder="$t('select_student')"
            searchable
            value-attribute="value"
            option-attribute="label"
          />
        </UFormGroup>

        <UFormGroup :label="$t('class')" required>
          <USelect
            v-model="model.ClassId"
            :options="classOptions"
            :placeholder="$t('select_class')"
            searchable
            value-attribute="value"
            option-attribute="label"
            @update:modelValue="onClassChange"
          />
        </UFormGroup>

        <UFormGroup :label="$t('course')" required>
          <USelect
            v-model="model.CourseId"
            :options="courseOptions"
            :placeholder="$t('select_course')"
            searchable
            value-attribute="value"
            option-attribute="label"
          />
        </UFormGroup>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormGroup :label="$t('enrolled_date')">
            <UInput v-model="model.EnrolledDate" type="date" />
          </UFormGroup>

          <UFormGroup :label="$t('status')">
            <USelect v-model="model.Status" :options="statusOptions" value-attribute="value" option-attribute="label" />
          </UFormGroup>
        </div>

        <UFormGroup :label="$t('note')">
          <UTextarea v-model="model.Note" rows="3" />
        </UFormGroup>
      </div>

      <template #footer>
        <button class="bg-gray-500 text-white px-4 py-2 rounded-[12px] mr-2" @click="closeSlideover">
          {{ $t('close') }}
        </button>
        <button @click="handleSubmit" class="bg-blue-500 text-white px-4 py-2 rounded-[12px]" :disabled="submitting">
          {{ $t('confirm') }}
        </button>
      </template>
    </RTSlideover>

    <!-- View Slideover -->
    <RTSlideover v-model="isViewOpen" :title="$t('enrollment_detail')">
      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormGroup :label="$t('enrollment_code')">
            <UInput :modelValue="viewModel.Code" disabled />
          </UFormGroup>
          <UFormGroup :label="$t('status')">
            <UInput :modelValue="getStatusLabel(viewModel.Status)" disabled />
          </UFormGroup>
        </div>

        <UFormGroup :label="$t('student')">
          <UInput :modelValue="viewModel.StudentName || '-'" disabled />
        </UFormGroup>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormGroup :label="$t('class')">
            <UInput :modelValue="viewModel.ClassCode || '-'" disabled />
          </UFormGroup>
          <UFormGroup :label="$t('course')">
            <UInput :modelValue="viewModel.CourseTitle || '-'" disabled />
          </UFormGroup>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormGroup :label="$t('enrolled_date')">
            <UInput :modelValue="viewModel.EnrolledDate || '-'" disabled />
          </UFormGroup>
          <UFormGroup :label="$t('created_by')">
            <UInput :modelValue="viewModel.CreatedBy || '-'" disabled />
          </UFormGroup>
        </div>

        <UFormGroup :label="$t('note')">
          <UTextarea :modelValue="viewModel.Note || '-'" rows="2" disabled />
        </UFormGroup>
      </div>

      <template #footer>
        <button class="bg-gray-500 text-white px-4 py-2 rounded-[12px]" @click="isViewOpen = false">
          {{ $t('close') }}
        </button>
      </template>
    </RTSlideover>
  </RTPageWrapper>
</template>

<script setup>
const { t } = useI18n()
const { confirm } = useConfirm()
const { notify } = useNotification()

const dataTable = ref()
const isSlideoverOpen = ref(false)
const isViewOpen = ref(false)
const isCreate = ref(true)
const submitting = ref(false)

const students = ref([])
const classes = ref([])
const courses = ref([])

const emptyModel = {
  Id: null,
  Code: '',
  StudentId: null,
  ClassId: null,
  CourseId: null,
  EnrolledDate: new Date().toISOString().substring(0, 10),
  Status: 'Enrolled',
  Note: '',
}

const model = ref({ ...emptyModel })
const viewModel = ref({})

const statusOptions = [
  { value: 'Enrolled', label: t('enrolled') },
  { value: 'Completed', label: t('completed') },
  { value: 'Dropped', label: t('dropped') },
]

const studentOptions = computed(() =>
  students.value.map(s => ({ value: s.Id, label: `${s.StudentCode || ''} - ${s.StudentName || ''}` }))
)

const classOptions = computed(() =>
  classes.value.map(c => ({ value: c.Id, label: `${c.Code || ''} - ${c.CourseTitle || ''} (${c.Room || ''})` }))
)

const courseOptions = computed(() =>
  courses.value.map(c => ({ value: c.Id, label: `${c.Code || ''} - ${c.Title || ''}` }))
)

const columns = [
  { key: 'enrollmentCode', data: 'EnrollmentCode', label: t('enrollment_code') },
  { key: 'student', data: 'StudentName', label: t('student'), slot: true },
  { key: 'class', data: 'ClassCode', label: t('class') },
  { key: 'course', data: 'CourseTitle', label: t('course'), slot: true },
  { key: 'enrolledDate', data: 'EnrolledDate', label: t('enrolled_date'), slot: true },
  { key: 'status', data: 'Status', label: t('status'), slot: true },
  { key: 'createdBy', data: 'CreatedBy', label: t('created_by'), slot: true },
  { key: 'updatedBy', data: 'UpdatedBy', label: t('updated_by'), slot: true },
  { key: 'actions', data: 'actions', label: t('action') },
]

const btnAction = [
  { type: 'edit', disabled: false },
  { type: 'delete', disabled: false },
  { type: 'view', disabled: false },
]

const getStatusClass = (status) => {
  if (status === 'Completed') return 'status-completed'
  if (status === 'Dropped') return 'status-dropped'
  return 'status-enrolled'
}

const getStatusLabel = (status) => {
  if (status === 'Completed') return t('completed')
  if (status === 'Dropped') return t('dropped')
  return t('enrolled')
}

const getStatusBadgeOptions = () => statusOptions

const statusColor = (status) => {
  if (status === 'Completed') return 'blue'
  if (status === 'Dropped') return 'red'
  return 'green'
}

const loadOptions = async () => {
  const { data, error } = await useHttp('/api/enrollment/options', { method: 'POST' })
  if (error) {
    console.error('Failed to load enrollment options:', error)
    return
  }
  students.value = data?.students || []
  classes.value = data?.classes || []
  courses.value = data?.courses || []
}

const onClassChange = (classId) => {
  const selectedClass = classes.value.find(c => c.Id === classId)
  if (selectedClass && selectedClass.CourseId) {
    model.value.CourseId = selectedClass.CourseId
  }
}

const actionClickCreate = () => {
  isCreate.value = true
  model.value = { ...emptyModel }
  isSlideoverOpen.value = true
}

const handleAction = (type, data) => {
  if (type === 'edit') {
    editEnrollment(data)
  } else if (type === 'delete') {
    actionDelete(data)
  } else if (type === 'view') {
    viewEnrollment(data)
  } else {
    notify(t('unknown_action'), 'info')
  }
}

const editEnrollment = (data) => {
  isCreate.value = false
  model.value = {
    Id: data.Id ?? null,
    Code: data.EnrollmentCode || '',
    StudentId: data.StudentId ?? null,
    ClassId: data.ClassId ?? null,
    CourseId: data.CourseId ?? null,
    EnrolledDate: data.EnrolledDate ? data.EnrolledDate.substring(0, 10) : '',
    Status: data.Status || 'Enrolled',
    Note: data.Note || '',
  }
  isSlideoverOpen.value = true
}

const viewEnrollment = (data) => {
  viewModel.value = { ...data }
  isViewOpen.value = true
}

const handleSubmit = async () => {
  if (!model.value.StudentId || !model.value.ClassId || !model.value.CourseId) {
    notify(t('fill_required_fields'), 'warning')
    return
  }

  submitting.value = true
  try {
    const { data, error } = await useHttp(
      isCreate.value ? '/api/enrollment/create' : '/api/enrollment/update',
      { method: 'POST', data: model.value }
    )

    if (error) {
      const message = error?.message || error?.data?.message || error
      if (String(message).toLowerCase().includes('already')) {
        notify(t('enrollment_already_exists'), 'warning')
      } else {
        notify(t('save_error'), 'error')
      }
      return
    }

    isSlideoverOpen.value = false
    notify(isCreate.value ? t('enrollment_created_successfully') : t('enrollment_updated_successfully'), 'success')
    await reloadTable()
  } catch (e) {
    console.error('Error saving enrollment:', e)
    notify(t('save_error'), 'error')
  } finally {
    submitting.value = false
  }
}

const actionDelete = async (data) => {
  const isConfirmed = await confirm({
    type: 'warning',
    title: t('do_you_want_to_delete', { value: `${data.EnrollmentCode || data.StudentName || ''}` }),
    description: t('this_action_cannot_be_undone'),
    confirmText: t('delete'),
  })

  if (isConfirmed) {
    const { error } = await useHttp(`/api/enrollment/delete?Id=${data.Id}`)
    if (error) {
      notify(t('save_error'), 'error')
      return
    }
    notify(t('enrollment_deleted_successfully'), 'success')
    await reloadTable()
  }
}

const reloadTable = async () => {
  try {
    if (dataTable.value?.reload) {
      dataTable.value.startLoading()
      await dataTable.value.reload()
    }
  } catch (error) {
    console.error('Error reloading table:', error)
  }
}

const fetchData = () => {
  dataTable.value?.reload()
}

const handleDataLoaded = (loaded) => {
  if (dataTable.value?.stopLoading) {
    dataTable.value.stopLoading()
  }
}

const handleError = (error) => {
  console.error('Table error:', error)
}

const closeSlideover = () => {
  isSlideoverOpen.value = false
}

onMounted(() => {
  loadOptions()
})

definePageMeta({ layout: 'navbar', middleware: 'auth' })
</script>

<style lang="scss" scoped>
.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  color: #fff;

  &.status-enrolled {
    background-color: #10b981;
  }

  &.status-completed {
    background-color: #3b82f6;
  }

  &.status-dropped {
    background-color: #ef4444;
  }
}
</style>