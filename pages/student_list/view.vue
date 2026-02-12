<template>
  <RTPageWrapper class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
    <!-- Header -->
    <header class="bg-white dark:bg-gray-800 shadow-sm">
      <div class="flex items-center">
        <UButton icon="i-heroicons-arrow-left" color="gray" variant="ghost" @click="goBack" />
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Student Information</h1>
      </div>
    </header>

    <!-- Main Content -->
    <main>
      <!-- Loading State -->
      <!-- <div v-if="loading" class="flex justify-center items-center h-64">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div> -->

      <!-- Error State -->
      <div v-if="error" class="bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-200 px-4 py-3 rounded relative" role="alert">
        <strong class="font-bold">Error: </strong>
        <span class="block sm:inline">{{ error }}</span>
      </div>

      <!-- Student Data -->
      <div v-else-if="student" class="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
        <!-- Student Header -->
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center">
          <div class="h-20 w-20 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 text-2xl font-bold">
            {{ student.StudentName.charAt(0) }}
          </div>
          <div class="ml-4">
            <h2 class="text-2xl font-bold text-gray-900 dark:text-white">{{ student.StudentName }}</h2>
            <p class="text-gray-600 dark:text-gray-400">{{ student.StudentNameEnglish }}</p>
            <div class="flex items-center mt-1">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" 
                    :class="student.StudentStatus ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'">
                {{ student.StudentStatus ? 'Active' : 'Inactive' }}
              </span>
              <span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {{ student.StudentCode }}
              </span>
            </div>
          </div>
        </div>

        <!-- Student Details -->
        <div class="px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Personal Information -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Personal Information</h3>
            <dl class="space-y-3">
              <div>
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Email</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ student.StudentEmail }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Gender</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ student.StudentGender }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Date of Birth</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ formatDate(student.StudentDOB) }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Place of Birth</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ student.StudentPOD || 'Not specified' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Phone Number</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ student.StudentPhoneNumber || 'Not specified' }}</dd>
              </div>
            </dl>
          </div>

          <!-- Academic Information -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Academic Information</h3>
            <dl class="space-y-3">
              <div>
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Class</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ student.ClassName || 'Not assigned' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Course</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ student.CourseTitle || 'Not enrolled' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Department</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ student.DepartmentName || 'Not assigned' }}</dd>
              </div>
            </dl>
          </div>

          <!-- Address -->
          <div class="md:col-span-2">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Address</h3>
            <p class="text-sm text-gray-900 dark:text-white">{{ student.StudentAddress || 'Not specified' }}</p>
          </div>
        </div>

        <!-- Metadata -->
        <div class="px-6 py-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
          <dl class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <dt class="text-gray-500 dark:text-gray-400">Created By</dt>
              <dd class="text-gray-900 dark:text-white">{{ student.CreatedByUsername }} on {{ formatDateTime(student.StudentCreatedDate) }}</dd>
            </div>
            <div v-if="student.UpdatedByUsername">
              <dt class="text-gray-500 dark:text-gray-400">Last Updated By</dt>
              <dd class="text-gray-900 dark:text-white">{{ student.UpdatedByUsername }} on {{ formatDateTime(student.StudentUpdatedDate) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </main>
  </RTPageWrapper>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// Student data state
const student = ref(null)
const loading = ref(false)
const error = ref(null)
const queryParams = useQueryParams();
const dataParam = queryParams().view // ✅ No import needed
console.log('Data Param:', dataParam) // Debugging log

// Format date for display
const formatDate = (dateString) => {
  if (!dateString) return 'Not specified'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Format datetime for display
const formatDateTime = (dateString) => {
  if (!dateString) return 'Not available'
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

async function getInfo(){
  try {
    loading.value = true

    if (!dataParam?.Id) throw new Error('Student ID is missing')

    const { data, error } = await useHttp('/api/student/getInfo', {
      method: 'POST',
      data: { Id: dataParam?.Id },
    });

    if (error) throw new Error(error.message)
    if(data){
      student.value = data
      loading.value = false
    }
    console.log('Fetched Student Data:', data) // Debugging log
  } catch (err) {
    error.value = 'Failed to load student information'
    console.log(err)
  }
}

const goBack = () => {
  navigateTo('/student_list') // Go back to previous page
}
// Fetch student data
onMounted(async () => {
  await getInfo()
})
definePageMeta({ layout: 'layout', middleware: ['auth'], role: "teacher" });
</script>

<style lang="scss">
// Custom SCSS styles can be added here
.student-card {
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  }
}

// Dark mode transitions
.dark-mode-transition {
  transition: background-color 0.3s ease, color 0.3s ease;
}
</style>