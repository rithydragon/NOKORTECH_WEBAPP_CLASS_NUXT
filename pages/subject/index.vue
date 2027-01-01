<template>
  <RTYHead :title="$t('subject')" />
  
  <RPageWrapper>
      <div class="flex  items-center mb-6">
        <h1 class="text-2xl font-bold">{{ $t('subject_list') }}</h1>
      </div>

      <RTable
        ref="dataTable"
        :api="{ url: `${API}/list`, method: 'POST' }"
        :columns="columns"
      >
        <template #headerRight>
          <RBtn type="add" color="add" :label="$t('new_subject')" icon="i-heroicons-plus" @click="openCreate" />
        </template>

        <template #Subject="{ rowData }">
          <div class="flex flex-col">
            <span>{{ tBy({km:rowData.Name,en:rowData.NameEnglish}) }}</span>
            <span class="color-sub-text text-xs">{{ rowData.Code || '-' }}</span>
          </div>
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
      <RSlideover v-model="isFormOpen" :title="isCreate ? $t('new_subject') : $t('edit_subject')">
        <UForm ref="refForm" :state="model">
          <div class="space-y-4">
            <RFormGroup :label="$t('code')" required>
              <RInput v-model="model.Code" :disabled="!!model.Id"/>
            </RFormGroup>

            <RFormGroup :label="$t('name')" required>
              <RInput v-model="model.Name" :placeholder="$t('name')" searchable value-attribute="value" option-attribute="label" />
            </RFormGroup>
            <RFormGroup :label="$t('name_english')" required>
              <RInput v-model="model.NameEnglish" :placeholder="$t('name_english')" searchable value-attribute="value" option-attribute="label" />
            </RFormGroup>
            <RFormGroup :label="$t('status')" required>
              <RSelect v-model="model.Status" :options="courseOptions" :placeholder="$t('select_course')" searchable value-attribute="value" option-attribute="label" />
            </RFormGroup>
            <RFormGroup :label="$t('note')">
              <RTextarea v-model="model.Description" rows="3" />
            </RFormGroup>
          </div>
        </UForm>

        <template #footer>
          <RBtn type="cancel" color="cancel" :label="$t('close')" :disabled="submitting" @click="isFormOpen = false"/>
          <RBtn type="save" color="save" :label="isCreate ? $t('save') : $t('edit')" :disabled="submitting" @click="handleSubmit()" />
        </template>
      </RSlideover>
  </RPageWrapper>
</template>

<script setup>
const API = '/api/subject'

const { t } = useI18n()
const toast = useToast()
const confirm = useConfirmStore()

const dataTable = ref()
const refForm = ref()
const isFormOpen = ref(false)
const isCreate = ref(true)
const submitting = ref(false)

const emptyModel = () => ({
  Id: null, Code: '', Name: null, NameEnglish: null,Status: 1, Description: '',
})
const model = ref(emptyModel())

function statusLabel(status){ 
  return status = 1 ? t('active') : t('inactive')
}
const formatDateTime = (value) => (value ? rtydate(value).format('MMM dd, yyyy hh:mm A') : '')

const courseOptions = computed(() => ([
  { value: 1, label:t('active', 'Active') },
  { value: 0, label:t('inactive', 'Inactive') }
]))

const columns = [
  { data: 'Name', title: t('subject'),render:"#Subject" ,className:'min-width all'},
  { data: 'Status', title: t('status'), render:"#Status",className:'min-width' },
  { data: 'Description', title: t('description'),render:"#Course",isLineClamp:true, className:'all'},
  { data: 'CreatedBy', title: t('created_by'),render:"#CreatedBy",className:'min-width'},
  { data: 'UpdatedBy', title: t('updated_by'),render:"#UpdatedBy",className:'min-width'},
]

const rowActions = ['edit', 'delete'].map((type) => ({ type, color: type, icon: type, disabled: false }))

const errorMessage = (error) => error?.Message || t('save_error')

const openCreate = () => {
  isCreate.value = true
  Object.assign(model, emptyModel())
  isFormOpen.value = true
}

const openEdit = (row) => {
  isCreate.value = false
  isFormOpen.value = true
  model = {
    Id: row.Id,
    Code: row.Code || '',
    Name: row.Name,
    NameEnglish: row.NameEnglish,
    Status: Number(row.Status) ?? 1,
    Description: row.Description || '',
  }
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
    toast.add({ title: t(isCreate.value ? 'subject_created_successfully' : 'subject_updated_successfully') })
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
      toast.add({ title: t('subject_deleted_successfully'), color: 'green' })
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