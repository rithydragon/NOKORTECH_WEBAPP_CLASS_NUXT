<template>
  <RTYHead :title="$t('enrollment_detail')" />
  <RPageWrapper>
    <RContent>
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">{{ $t('enrollment_detail') }}</h1>
        <UButton :label="$t('close')" icon="i-heroicons-arrow-left" color="gray" @click="navigateTo('/enrollment')" />
      </div>

      <p v-if="loading" role="status">{{ $t('loading') }}</p>
      <p v-else-if="errorText" role="alert" class="text-red-600">{{ errorText }}</p>

      <div v-else class="max-w-3xl space-y-6">
        <header class="flex items-center gap-3">
          <RAvatar size="56" :gender="record.StudentGender" :active="record.Status === 'Enrolled'" />
          <div>
            <p class="text-lg font-semibold">{{ record.StudentName || '-' }}</p>
            <p class="color-sub-text text-sm">{{ record.StudentCode || '-' }}</p>
          </div>
        </header>

        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          <div v-for="field in fields" :key="field.label">
            <dt class="color-sub-text text-sm">{{ $t(field.label) }}</dt>
            <dd class="whitespace-pre-line break-words">{{ field.value || '-' }}</dd>
          </div>
        </dl>
      </div>
    </RContent>
  </RPageWrapper>
</template>

<script setup>
import { onMounted ,watch } from 'vue'
const { t } = useI18n()
const route = useRoute()

const record = ref(null)
const loading = ref(true)
const errorText = ref('')

// ASSUMPTION: useQueryParams stores the object as JSON in route.query.enrollment.
const enrollmentData = computed(() => {
  queryParams()?.enrollment
})

const formatDate = (value) => (value ? rtydate(value).format('MMM dd, yyyy') : '')
const audit = (name, value) => [name, value && rtydate(value).format('MMM dd, yyyy hh:mm A')].filter(Boolean).join('\n')

const fields = computed(() => {
  const r = record.value
  if (!r) return []
  return [
    { label: 'enrollment_code', value: r.EnrollmentCode },
    { label: 'status', value: t((r.Status || 'Enrolled').toLowerCase()) },
    { label: 'class', value: r.ClassCode },
    { label: 'course', value: [r.CourseCode, r.CourseTitle].filter(Boolean).join(' - ') },
    { label: 'enrolled_date', value: formatDate(r.EnrolledDate) },
    { label: 'note', value: r.Note },
    { label: 'created_by', value: audit(r.CreatedBy, r.CreatedAt) },
    { label: 'updated_by', value: audit(r.UpdatedBy, r.UpdatedAt) },
  ]
})

const loadRecord = async () => {
  loading.value = true
  record.value = null
  try{
    const { data, error } = await useHttp(`/api/enrollment/info`, { method: 'POST', data: { Id: enrollmentData.value?.Id } })
    if (error.value) error.value
    else record.value = data.value
  }catch(e){
    useToast().add({title: e?.Message || 'Error get data', color:'red'})
    if (!record.value && !errorText.value) errorText.value = t('data_not_found')
  } finally{
    loading.value = false
  }
}

onMounted(loadRecord)
watch(() => route.query.enrollment, loadRecord)

definePageMeta({ layout: 'navbar', middleware: 'auth' })
</script>