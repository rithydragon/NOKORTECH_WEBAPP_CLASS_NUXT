<script setup>
import { ref, onMounted, render } from "vue";

const API = 'api/class'
const confirm = useConfirmStore()
const { t } = useI18n()
const teachers = ref([]);
const classes = ref([]);
const openAssign = ref(false)
const isFormOpen = ref(false)
const submitting = ref(false)
const selectedTeacher = ref(null);
const selectedClass = ref(null);
const message = ref("");
const refTable = ref()
const refForm = ref()
const isCreate = ref(true)

const emptyModel = () => ({
  Code: '', Room: null, Semester: null,MaxEnrollment: null,Instructor:null, Academic:null,StartDate: new Date().toISOString().split('T')[0],EndDate:null, Status: 1, Description: '',
})
const model = ref(emptyModel())

function submitBtn(){
  refForm.value?.submit()
}

const statusOptions = computed(() =>
  ['ENABLED', 'DISABLED', 'PENDING'].map((value) => ({ value, label: t(value.toLowerCase()) }))
)
async function reloadTable() {
  refTable.value?.reload?.()
}
const fetchTeachers = async () => {
  try{
    const { data, error } = await useHttp("/api/teachers/list");
    if(error.value) error.value
    teachers.value = data.value.map((d) => ({value: d.Id, label:d.Name}))
  }catch(e){
    useToast().add({title: e?.Message || 'Get teachers list faild!' , color: 'red'})
  }
};

const fetchClasses = async () => {
  try{
    const { data, error } = await useHttp("/api/teachings/list");
    if(error.value) error.value
    classes.value = data.value.map((d) => ({value: d.Id, label:d.Name}))
  }catch(e){
    useToast().add({title:e?.Message ,color:'red'})
  }
};

const assignClass = async () => {
  if (!selectedTeacher.value || !selectedClass.value) return;
  try{
    const { data, error } = await useHttp("/api/class/assign", {
      method: "POST",
      data: {
        teacherId: selectedTeacher.value,
        classId: selectedClass.value,
      },
    });
    if(error.value) error.value
    useToast().add({title:'Assigned successfully!',color:'green'})
  } catch(e){
    useToast().add({title:e?.Message || 'Assigned failed!',color:'red'})
  }
};

onMounted(async () => {
  await Promise.all([
    fetchTeachers(),
    fetchClasses()
  ])
});

const columns = [
  { data: "Code", title: t('code') ,render:"#Room", className:'min-width all'},
  { data: "Semester", title: t('semester'),render:"#Semester" , className:'min-width all'},
  { data: "InstructorId", title: t('instructor') , render: "#Instructor", className:'min-width all'},
  { data: "MaxEnrollment", title: t('max_enrollment') , render: "#MaxEnrollment", className:'min-width all'},
  { data: 'StartDate', title: t('start_date'), render:"#StartDate",className:'min-width' },
  { data: 'EndDate', title: t('end_date'), render:"#EndDate",className:'min-width'},
  { data: 'Status', title: t('status'), render:"#Status",className:'alls'},
  { data: 'CreatedBy', title: t('created_by'),render:"#CreatedBy",className:'min-width'},
  { data: 'UpdatedBy', title: t('updated_by'),render:"#UpdatedBy",className:'min-width'},
]

const statusLabel = (status) => t((status = 'ENABLED' ? 'ENABLED' : status = 'DISABLED' ? 'DISABLED' : status = 'PENDING' ? 'PENDING' : 'PENDING').toLowerCase())

const rowActions = ['edit', 'delete'].map((type) => ({ type, color: type, icon: type, disabled: false }))
const handleAction = (type, row) => ({ edit: openEdit, delete: confirmDelete})[type]?.(row)
const formatDateTime = (value) => (value ? rtydate(value).format('MMM dd, yyyy hh:mm A') : '')
const formatDate = (value) => (value ? rtydate(value).format('MMM dd, yyyy') : '')

const openCreate = () => {
  isCreate.value = true
  model.value = emptyModel()
  isFormOpen.value = true
}

const openEdit = (row) => {
  isCreate.value = false
  model.value = row
  // model.value = {
  //   Id: row.Id,
  //   Code: row.Code || '',
  //   Name: row.Name,
  //   NameEnglish: row.NameEnglish,
  //   Status: row.Status || 1,
  //   Description: row.Description || '',
  // }
  isFormOpen.value = true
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
    message: t('do_you_want_to_delete', { value: `<b class='font-semi-bold'> ${row.Code || row.Room || ''}</b>` }),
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

definePageMeta({
  layout:'navbar'
})
</script>

<template>
  <RPageWrapper>
    <RTable ref="refTable" :api="{url:`${API}/list`, method:'post'}" :columns="columns">
      <template #headerRight>
        <RBtn type="add" color="add" icon="add" @click="openCreate()" />
      </template>
      <template #Semester="{ rowData }">
        <div class="flex flex-col">
          <span> {{ rowData.Semester ?? '' }}</span>
          <span class="color-sub-text"> {{ rowData.Year ?? '' }}</span>
        </div>
      </template>
      <template #Room="{ rowData }">
        <div class="flex flex-col">
          <span> {{ rowData.Room ?? '' }}</span>
          <span class="color-sub-text"> {{ rowData.Room ?? '' }}</span>
        </div>
      </template>
      <template #Instructor="{ rowData }">
          <div class="flex items-center gap-2">
            <RAvatar :src="rowData.InstructorAvatar ?? ''" size="s" />
            <div class="flex flex-col">
              <span>{{ tBy({km:rowData.InstructorName,en:rowData.InstructortNameEnglish}) }}</span>
              <span class="color-sub-text text-xs">{{ rowData.InstructorCode || '-' }}</span>
            </div>
          </div>
        </template>
      <template #StartDate="{ rowData }">
          <span>{{ formatDate(rowData.StartDate) }}</span>
        </template>
        <template #EndDate="{ rowData }">
          <span>{{ formatDate(rowData.EndDate) }}</span>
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
  </RPageWrapper>
  <RSlideover v-model="isFormOpen" :title="isCreate ? $t('new_course') : $t('edit_course')">
    <UForm ref="refForm" :state="model">
      <div class="space-y-4">
        <RFormGroup :label="$t('code')" required>
          <RInput v-model="model.Code" />
        </RFormGroup>
        <RFormGroup :label="$t('title')" required>
          <RInput v-model="model.Room" :placeholder="$t('room')"/>
        </RFormGroup>
        <RFormGroup :label="$t('semester')" required>
          <RInput v-model="model.Semester" :placeholder="$t('semester')"/>
        </RFormGroup>
        <RFormGroup :label="$t('max_enrollment')" required>
          <RInput v-model="model.MaxEnrollment" type="number" :placeholder="$t('cost')"/>
        </RFormGroup>
        <div class="flex gap-2 w-full">
          <RFormGroup :label="$t('start_date')" required>
            <RInput v-model="model.StartDate" type="date" :placeholder="$t('start_date')" class="w-full"/>
          </RFormGroup>
          <RFormGroup :label="$t('endt_date')" required>
            <RInput v-model="model.EndDate" type="date" :placeholder="$t('end_date')" class="w-full"/>
          </RFormGroup>
        </div>
        <RFormGroup :label="$t('status')" required>
          <RSelect v-model="model.Instructor" :options="teachers" :placeholder="$t('select_teacher')"/>
        </RFormGroup>
        <RFormGroup :label="$t('status')" required>
          <RSelect v-model="model.Academic" :options="teachers" :placeholder="$t('select_teacher')"/>
        </RFormGroup>
        <RFormGroup :label="$t('status')" required>
          <RSelect v-model="model.Status" :options="statusOptions" :placeholder="$t('select_teacher')"/>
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
  <RSlideover v-model="openAssign">
      <div class="p-4">
    <h1 class="text-2xl font-bold">Assign Class</h1>
    <div class="flex flex-col space-y-4 mt-4">
      <RSelect v-model="selectedTeacher" :options="teachers" />
      <RSelect v-model="selectedClass" :options="classes"/>
      <button @click="assignClass" class="bg-blue-500 text-white p-2 rounded">Assign Class</button>
      <p v-if="message" class="text-green-500">{{ message }}</p>
    </div>
  </div>
  </RSlideover>
</template>

<style lang="scss">
.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  color: #fff;

  &.status-enabled { background-color: #047857; }
  &.status-pending { background-color: #1d4ed8; }
  &.status-disabled { background-color: #b91c1c; }
}
</style>
