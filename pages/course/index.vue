<template>
  <RTYHead :title="$t('course')" />
  
  <RPageWrapper>
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">{{ $t('course_list') }}</h1>
      </div>

      <RTable
        ref="dataTable"
        :api="{ url: `${API}/list`, method: 'POST' }"
        :columns="columns"
      >
        <template #headerRight>
          <RBtn type="add" color="add" :label="$t('new_course')" icon="i-heroicons-plus" @click="openCreate" />
        </template>

        <template #filter="{ filters, update }">
          <div class="flex gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mt-4">
            <RSelect v-model="filters.Status" :options="statusOptions" :placeholder="$t('status')" @update:modelValue="update" />
          </div>
        </template>

        <template #Title="{ rowData }">
          <div class="flex flex-col">
            <span>{{ tBy({km:rowData.Title,en:rowData.TitleEnglish}) }}</span>
            <span class="color-sub-text text-xs">{{ rowData.Code || '-' }}</span>
          </div>
        </template>
        <template #StartDate="{ rowData }">
          <span>{{ formatDate(rowData.StartDate) }}</span>
        </template>
        <template #EndDate="{ rowData }">
          <span>{{ formatDate(rowData.EndDate) }}</span>
        </template>

        <template #Status="{ rowData }">
          <span class="status-badge" :class="`status-${(rowData.Status = 1 ? 'active':'inactive').toLowerCase()}`">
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
      <RSlideover v-model="isFormOpen" :title="isCreate ? $t('new_course') : $t('edit_course')">
        <UForm ref="refForm" :state="model">
          <div class="space-y-4">
            <RFormGroup :label="$t('code')" required :disabled="!!model.Id">
              <RInput v-model="model.Code" />
            </RFormGroup>

            <RFormGroup :label="$t('title')" required>
              <RInput v-model="model.Title" :placeholder="$t('title')"/>
            </RFormGroup>
            <RFormGroup :label="$t('title_english')" required>
              <RInput v-model="model.TitleEnglish" :placeholder="$t('title_english')"/>
            </RFormGroup>
            <RFormGroup :label="$t('cost')" required>
              <RInput v-model="model.Cost" type="number" :placeholder="$t('cost')"/>
            </RFormGroup>
            <div class="flex gap-2 w-full">
              <RFormGroup :label="$t('start_date')" required>
                <RInput v-model="model.StartDate" type="date" :placeholder="$t('start_date')" class="w-full"/>
              </RFormGroup>
              <RFormGroup :label="$t('end_date')" required>
                <RInput v-model="model.EndDate" type="date" :placeholder="$t('end_date')" class="w-full"/>
              </RFormGroup>
            </div>
            <RFormGroup :label="$t('status')" required>
              <RSelect v-model="model.Status" :options="courseOptions" :placeholder="$t('select_course')"/>
            </RFormGroup>
            <RFormGroup :label="$t('note')">
              <RTextarea v-model="model.Description" rows="3" />
            </RFormGroup>
          </div>
        </UForm>

        <template #footer>
          <RBtn type="cancel" color="cancel" :label="$t('close')" :disabled="submitting" @click="isFormOpen = false"/>
          <RBtn type="save" color="save" label="save" :disabled="submitting" @click="handleSubmit()" />
        </template>
      </RSlideover>
  </RPageWrapper>
</template>

<script setup>
const API = '/api/course'

const { t } = useI18n()
const toast = useToast()
const confirm = useConfirmStore()

const dataTable = ref()
const refForm = ref()
const isFormOpen = ref(false)
const isCreate = ref(true)
const submitting = ref(false)
const today = new Date().toLocaleDateString('en-CA') // local YYYY-MM-DD

const emptyModel = () => ({
  Id: null,Code: '', Title: null, TitleEnglish: null,Cost: null,StartDate: today,EndDate:today, Status: 1, Description: '',
})
const model = ref(emptyModel())

function submitBtn(){
  refForm.value?.submit()
}
const statusOptions = computed(() =>
  ['Enrolled', 'Completed', 'Dropped'].map((value) => ({ value, label: t(value.toLowerCase()) }))
)
const statusLabel = (status) => status = 1 ? t('active') : t('inactive')
const formatDateTime = (value) => (value ? rtydate(value).format('MMM dd, yyyy hh:mm A') : '')
const formatDate = (value) => (value ? rtydate(value).format('MMM dd, yyyy') : '')

const courseOptions = computed(() => ([
  { value: 1, label:t('active', 'Active') },
  { value: 0, label:t('inactive', 'Inactive') }
]))

const columns = [
  { data: 'Title', title: t('title'),render:"#Title" ,className:'min-width all'},
  { data: 'Cost', title: t('cost'), render:"#Cost",className:'min-width all' },
  { data: 'Status', title: t('status'), render:"#Status",className:'min-width' },
  { data: 'Level', title: t('level'), render:"#Level",className:'min-width' },
  { data: 'StartDate', title: t('start_date'), render:"#StartDate",className:'min-width' },
  { data: 'EndDate', title: t('end_date'), render:"#EndDate",className:'min-width' },
  { data: 'Description', title: t('description'),render:"#Course",isLineClamp:true, className:'all'},
  { data: 'CreatedBy', title: t('created_by'),render:"#CreatedBy",className:'min-width'},
  { data: 'UpdatedBy', title: t('updated_by'),render:"#UpdatedBy",className:'min-width'},
]

const rowActions = ['edit', 'delete'].map((type) => ({ type, color: type, icon: type, disabled: false }))

const errorMessage = (error) => error?.Message || t('save_error')

const openCreate = () => {
  isCreate.value = true
  model.value = emptyModel()
  isFormOpen.value = true
}

const openEdit = (row) => {
  isCreate.value = false
  // model.value = row
  model.value = {
    Id: row.Id,
    Code: row.Code || '',
    Title: row.Title,
    TitleEnglish: row.TitleEnglish,
    Cost: row.Cost,
    StartDate: new Date(row.StartDate).toLocaleDateString('en-CA'),
    EndDate: new Date(row.EndDate).toLocaleDateString('en-CA'),
    Status: Number(row.Status) || 1,
    Description: row.Description || '',
  }
  isFormOpen.value = true
}

const reloadTable = async () => {
  dataTable.value?.reload?.()
}

async function handleSubmit(){
  submitting.value = true
  try {
    const { data,error } = await useHttp(`${API}/${isCreate.value ? 'create' : 'update'}`, { method: 'POST', data: model.value })
    if (error.value) throw error.value
    isFormOpen.value = false
    toast.add({ title: t(isCreate.value ? 'course_created_successfully' : 'course_updated_successfully') })
    await reloadTable()
  } catch(e){
    toast.add({ title: e?.Message, color: 'red' })
  } finally{
    submitting.value = false
  }
}

const confirmDelete = (row) => {
  confirm.show({
    type: 'delete',
    message: t('do_you_want_to_delete', { value: `<b class='font-semi-bold'> ${row.Code || row.Name || ''}</b>` }),
    // description: t('this_action_cannot_be_undone'),
    confirmText: t('delete'),
    onConfirm: async () => {
      const { error } = await useHttp(`${API}/delete?Id=${row.Id}`)
      if (error.value) {
        toast.add({ title: errorMessage(error.value), color: 'red' })
        return
      }
      toast.add({ title: t('course_deleted_successfully'), color: 'green' })
      await reloadTable()
    },
  })
}

const handleAction = (type, row) => ({ edit: openEdit, delete: confirmDelete})[type]?.(row)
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

  &.status-active { background-color: #4bb35a; }
  &.status-inactive { background-color: #b91c1c; }
}
</style>