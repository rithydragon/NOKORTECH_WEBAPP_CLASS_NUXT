<template>
  <RTYHead :title="$t('user_management')" />
  <RPageWrapper>
    <RContent>
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">{{ $t('user_management') }}</h1>
      </div>
      <RTable ref="dataTable" :api="{ url: '/api/user/list', method: 'POST' }" :columns="columns" 
        @update:data="handleFilters" >
        <!-- Custom Header -->
        <template #headerRight>
          <UButton :label="$t('add')" icon="i-heroicons-plus" @click="actionClickCreate" />
        </template>

        <template #UserActive="{ rowData }">
          <div class="flex items-center gap-2">
            <RAvatar size="30" :gender="rowData?.Gender" :active="rowData?.UserActive" />
            <span class="color-sub-text">@{{ rowData.Username ? rowData.Username : '' }}</span>
          </div>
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
          <RTblBtns :items="btnAction" @actionClick="(action) => handleAction(action, rowData)" />
        </template>
      </RTable>

      <!-- Slideover for Create/Edit -->
      <RSlideover v-model="isSlideoverOpen" :title="isCreate ? $t('new_user') : $t('edit_user')">
        <div class="space-y-4">
          <UFormGroup label="User Code" required>
            <RInput v-model="model.UserCode" :disabled="operationType === 'edit'" />
          </UFormGroup>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UFormGroup label="Name" required>
              <RInput v-model="model.Name" />
            </UFormGroup>

            <UFormGroup label="Name (English)">
              <RInput v-model="model.NameEnglish" />
            </UFormGroup>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UFormGroup label="Username" required>
              <RInput v-model="model.Username" />
            </UFormGroup>

            <UFormGroup label="Email" required>
              <RInput v-model="model.Email" type="email" />
            </UFormGroup>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UFormGroup v-if="isCreate" label="Password" required>
              <RInput v-model="model.Password" type="password" required />
            </UFormGroup>
            <UFormGroup label="Gender">
              <RSelect v-model="model.Gender" :options="['Male', 'Female', 'Custom']" />
            </UFormGroup>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UFormGroup label="User Type">
              <RSelect v-model="model.UserType" searchable 
                :options="['Admin', 'User', 'Manager', 'General', 'System', 'Student', 'Teacher']" />
            </UFormGroup>

            <UFormGroup label="Date of Birth">
              <RInput v-model="model.DateOfBirth" type="date" />
            </UFormGroup>
          </div>

          <UFormGroup label="Place of Birth">
            <RInput v-model="model.PlaceOfBirth" />
          </UFormGroup>

          <UFormGroup label="Address">
            <RTextarea v-model="model.Address" rows="3" />
          </UFormGroup>

          <UFormGroup label="Phone Number">
            <RInput v-model="model.PhoneNumber" type="tel" />
          </UFormGroup>
        </div>

        <template #footer>
          <button class="bg-gray-500 text-white px-4 py-2 rounded-[12px] mr-2" @click="closeSlideover">
            {{ $t('close') }}
          </button>
          <button @click="handleSubmit" class="bg-blue-500 text-white px-4 py-2 rounded-[12px]">
            {{ $t('confirm') }}
          </button>
        </template>
      </RSlideover>
    </RContent>
  </RPageWrapper>
</template>

<script setup>
const { t } = useI18n()
const loading = ref(false)
// const model = ref({})
const isSlideoverOpen = ref(false)
const isCreate = ref(true)
const dataTable = ref()
const operationType = ref('create') // 'create' or 'edit'
const confirm  = useConfirmStore(); // Make sure to import useConfirm
const { notify } = useNotification()

// Success notification
notify('Profile updated successfully!')

// Initial empty user object
const emptyUser = {
  UserCode: '',
  Name: '',
  NameEnglish: '',
  Username: '',
  Email: '',
  Password: '',
  Gender: '',
  UserType: '',
  DateOfBirth: null,
  // DateOfBirth: model.DateOfBirth ? `${model.DateOfBirth} 00:00:00` : null,
  PlaceOfBirth: '',
  Address: '',
  PhoneNumber: '',
}
// initialize model with empty user
const model = ref({ ...emptyUser })

// Table columns configuration
const columns = [
  { data: 'UserCode', title: t('code') ,className:'min-width all'},
  { data: 'UserActive', title: t('') ,className:'min-width all'},
  { data: 'Name', title: t('name') ,className:'min-width all' },
  {
    data: 'NameEnglish', title: t('english_name'),className:'min-width',
    render: row => row.highlight ? 'text-green-600 font-bold' : '', // Dynamic class
    cellClass: 'truncate max-w-[200px]' // Cell specific
  },
  { data: 'Username', title: t('username'),className:'min-width', },
  {
    data: 'Email',
    title: t('email'),
    className:'min-width',
  },
  {
    data: 'Gender', title: t('gender'),
    expandable: true,
    className: row => ({
      'active': 'text-green-600',
      'inactive': 'text-gray-400'
    }[row.status])
  },
  { data: 'UserType', title: t('user_type'), className:'all',expandable: (row) => row.status === 'active' },// Only expandable for active rows 
  { data: 'CreatedBy', title: t('created_by'), className:'min-width' },
  { data: 'UpdatedBy', title: t('updated_by'), className:'min-width' },
]
const btnAction = [
  { label: 'edit', type: 'edit', icon: 'edit', disabled: false },
  { label: 'delete', type: 'delete', icon: 'delete', disabled: false },
  { label: 'view', type: 'view', icon: 'view', disabled: false },
]

// reset form for new user creation
const createUser = () => {
  isCreate.value = true
  model.value = {
    ...emptyUser,
    DateOfBirth: new Date().toISOString().substring(0, 10), // Default to today
  }
  operationType.value = 'create'
  isSlideoverOpen.value = true
}


const handleAction = (type, data) => {
  if (type == "edit") {
    editUser(data)
  } else if (type == "delete") {
    actionDelete(data)
  } else if (type == "view") {
    viewUser(data)
  } else if (type == "update") {
    notify("Update action clicked")
  } else {
    notify("Unknown action clicked")
    console.log("Unknown action clicked")
  }
}
const handleFilters = (filters) => {
  // Handle filters
}

const statusColor = (status) => {
  return status === 'active' ? 'green' : 'red'
}

// Initialize form for creating new user
const actionClickCreate = () => {
  isCreate.value = true
  model.value = { ...emptyUser }
  operationType.value = 'create'
  isSlideoverOpen.value = true
}

// Initialize form for editing user
const editUser1 = (user) => {
  loadUser(user)
  isCreate.value = false
  model.value = { ...user }
  operationType.value = 'edit'
  isSlideoverOpen.value = true
}

// load existing user for editing
const editUser = (user) => {
  isCreate.value = false
  operationType.value = 'edit'
  isSlideoverOpen.value = true

  model.value = {
    ...user,
    DateOfBirth: user.DateOfBirth ? user.DateOfBirth.substring(0, 10) : null,
  }
}
const loadUser = (user) => {
  model.UserCode = user.UserCode
  model.Name = user.Name
  model.NameEnglish = user.NameEnglish
  model.Username = user.Username
  model.Email = user.Email
  model.Password = user.Password,
  model.Gender = user.Gender
  model.UserType = user.UserType
  model.DateOfBirth = user.DateOfBirth ? user.DateOfBirth.substring(0, 10) : ''
  model.PlaceOfBirth = user.PlaceOfBirth
  model.Address = user.Address
  model.PhoneNumber = user.PhoneNumber
}


const queryParams = useQueryParams() // ✅ No import needed
const viewUser = (data) => {
  const path = '/users/userManagement/info'
  queryParams(path, data, 'user') // ✅ No error here
}

// Handle form submission
const handleSubmit = async () => {
  try {
    const { data, error } = await useHttp(
      isCreate.value
        ? '/api/user/create'
        : `/api/user/update`,
      {
        method: 'POST',
        data: isCreate.value ? model.value : model.value
      }
    )
    if (error.value) throw error.value
    isSlideoverOpen.value = false
    reloadTable()
  } catch (error) {
    console.log('Error saving user:', error)
  }
}

const actionDelete = async (data) => {
  confirm.show({
    type: 'warning',
    title: t('do_you_want_to_delete', { value: `${data?.UserCode}` }),
    description: t('this_action_cannot_be_undone'), // Optional description
    confirmText: t('delete'), // Optional button text
    onConfirm: async () => {
      try {
        loading.value = true;
        await deleteUser(data.UserId);
      } catch (error) {
        console.log('Error deleting user:', error);
      } finally {
        loading.value = false;
      }
      await reloadTable();
    }
  });
}

const deleteUser = async (id) => {
  try {
    const { data, error } = await useHttp(`/api/user/delete?Id=${id}`)
    if (error.value) throw  error.value
    reloadTable()
  } catch (error) {
    useToast().add({ title: error?.Message || t('failed_to_delete_user'), color:'red'})
  }
};

// Improved reloadTable function with error handling
const reloadTable = async () => dataTable.value?.reload()
const getStatusColor = (status) => {
  if (!status || typeof status !== 'string') {
    return 'blue'; // Default color for unexpected values
  }

  const statusColors = {
    active: 'green',
    inactive: 'red',
    pending: 'yellow',
    banned: 'gray'
  };

  return statusColors[status.toLowerCase()] || 'blue';
};

const handleDataLoaded = (data) => {
}

const closeSlideover = () => {
  isSlideoverOpen.value = false
}
definePageMeta({ layout: 'navbar', middleware: 'auth' })
</script>
