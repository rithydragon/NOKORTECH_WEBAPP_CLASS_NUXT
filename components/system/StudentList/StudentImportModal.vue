<template>
  <UModal v-model="isOpen" :title="$t('import')" :dismissible="!isImporting">
      <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-2">
          <input type="file" accept=".xlsx,.xls,.csv" :disabled="isParsing || isImporting" @change="onFile" />
          <UButton variant="link" icon="i-lucide-download" :label="$t('download_template')" @click="downloadTemplate" />
        </div>

        <UAlert v-if="result && !errors.length" color="success" variant="subtle"
          :title="`${result.students.length} ${$t('record')}`" />

        <UAlert v-if="errors.length" color="error" variant="subtle" :title="`${errors.length} ${$t('errors')}`">
          <template #description>
            <ul class="max-h-60 overflow-y-auto">
              <li v-for="(e, i) in errors.slice(0, 100)" :key="i">
                <template v-if="e.row">{{ $t('row') }} {{ e.row }}, {{ e.field }}: </template>{{ $t(e.code) }}
              </li>
            </ul>
          </template>
        </UAlert>
      </div>

    <template #footer>
        <UButton color="neutral" variant="outline" :label="$t('cancel')" :disabled="isImporting" @click="isOpen = false" />
        <UButton :label="$t('import')" :loading="isImporting || isParsing"
          :disabled="!result?.students.length || errors.length > 0" @click="submit" />
    </template>
  </UModal>
</template>

<script setup>
import { parseStudents, downloadTemplate } from '~/utils/studentExcel'

const isOpen = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  classes: { type: Array, required: true } // [{ value: ClassId, label: ClassName }]
})
const emit = defineEmits(['imported'])

const { t } = useI18n()
const toast = useToast()

const result = shallowRef(null)
const isParsing = ref(false)
const isImporting = ref(false)
const errors = computed(() => result.value?.errors ?? [])

watch(isOpen, () => (result.value = null))

async function onFile({ target }) {
  const file = target.files?.[0]
  target.value = '' // so a corrected file with the same name can be picked again
  if (!file) return

  result.value = null
  isParsing.value = true
  try {
    result.value = await parseStudents(file, props.classes)
  } catch (error) {
    console.error('Import parse failed:', error)
    result.value = { students: [], errors: [{ row: 0, field: '', code: 'invalid_file' }] }
  } finally {
    isParsing.value = false
  }
}

async function submit() {
  if (isImporting.value) return
  isImporting.value = true
  try {
    const { error } = await useHttp('/api/student/import', {
      method: 'POST',
      data: { students: result.value.students }
    })
    if (error.value) throw error.value
    toast.add({ title: t('saved'), color: 'success' })
    isOpen.value = false
    emit('imported')
  } catch (error) {
    toast.add({ title: t('something_went_wrong'), description: error?.message ?? error?.Message, color: 'error' })
  } finally {
    isImporting.value = false
  }
}
</script>
