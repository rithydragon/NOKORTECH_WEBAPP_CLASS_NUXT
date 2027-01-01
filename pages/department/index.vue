<script setup>
import { data } from 'autoprefixer';
import { ref, onMounted } from 'vue';

const API = 'api/department'
const refTable = ref()
const confirm = useConfirmStore()
const departments = ref([]);
const submitting = ref(false)
const showSlideover = ref(false);
const { t } = useI18n()
const toast = useToast()
const isCreate  = ref(true)
const emptyModel = () => ({
  Id: null, Code: '',Name: null, NameEnglish: null, Description:null
})
const model = ref(emptyModel())

async function reloadTable() {
  refTable.value?.reload()
}

function openCreate(){
  model.value = {}
  showSlideover.value = true
}
const openEdit = (row) => {
  isCreate.value = false
  model.value = row
  // model.value = {
  //   Id: row.Id,
  //   Code: row.Code || '',
  //   StudentId: row.StudentId,
  //   ClassId: row.ClassId,
  //   CourseId: row.CourseId,
  //   EnrolledDate: row.EnrolledDate?.substring(0, 10) || '',
  //   Status: row.Status || 'Enrolled',
  //   Note: row.Note || '',
  // }
  showSlideover.value = true
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const { data,error } = await useHttp(`${API}/${isCreate.value ? 'create' : 'update'}`, { method: 'POST', data: model.value })
    if (error.value) throw error.value
    toast.add({ title: t(isCreate.value ? 'academic_created_successfully' : 'academic_updated_successfully') })
    showSlideover.value = false
    await reloadTable()
    submitting.value = false
  } catch(e){
    toast.add({ title: e?.Message || 'Error change', color: 'red' })
  }
}
// Delete department
const askDelete = async (d) => {
  confirm.show({
    type:'delete',
    message:"Are you sure you want to delete this department?",
    onConfirm: async () =>  {
      try {
        const { data,error } = await useHttp(`${API}/delete?Id=${d.Id}`, { method: 'get' });
        if(error.value) throw error.value
        await reloadTable(); // Refresh list
      } catch (error) {
        useToast().add({title:error?.Message || 'Delete failed', color:'red'})
      }
    }
  })
};
const rowActions = ['view', 'edit', 'delete'].map(type => ({ type, label: type, icon: type, color: type }))
const rowHandlers = {
  // view: row => queryParams('/student_list/view', row, 'view'),
  edit: openEdit,
  delete: askDelete
}
const columns = [
  { data:'Code', title:t('code'), className:'min-width all'},
  { data:'Name', title:t('name'),render:"#Name", className:'min-width all'},
  { data:'Description', title:('description'),isLineClamp:true, className:'all'},
  { data:'CreatedBy', title: t('created_by'),render:"#CreatedBy", className:'min-width'},
  { data:'UpdatedBy', title:t('updated_by'),render:"#UpdatedBy", className:'min-width'},
]

definePageMeta({layout:'navbar'})
</script>

<template>
  <RPageWrapper>
    <RTable ref="refTable" :api="{url:`${API}/list`, method:'post'}" :columns="columns">
      <template #headerRight>
        <RBtn type="add" icon="add" :label="$t('add')" @click="openCreate()" />
      </template>
      <template #Name="{rowData}">
        <span>{{ tBy({km:rowData.Name, en:rowData.NameEnglish}) }}</span>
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

    <RSlideover v-model="showSlideover" :title="isCreate ? $t('new_academic') : $t('edit_academic')">
        <div class="space-y-4">
          <RFormGroup :label="$t('code')" required>
            <RInput v-model="model.Code" />
          </RFormGroup>
          <RFormGroup :label="$t('name')" required>
            <RInput v-model="model.Name" />
          </RFormGroup>
          <RFormGroup :label="$t('name_english')">
            <RInput v-model="model.NameEnglish" />
          </RFormGroup>
          <RFormGroup :label="$t('description')">
            <RTextarea v-model="model.Description" rows="3" />
          </RFormGroup>
        </div>
        <template #footer>
          <RBtn type="cancel" color="cancel" :label="$t('close')"  @click="isFormOpen = false"/>
          <RBtn type="save" color="save" :label="$t('save')" :diabled="submitting" @click="handleSubmit()" />
        </template>
      </RSlideover>
  </RPageWrapper>

</template>
