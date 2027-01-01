<template>
  <RModal v-model="isOpen" :title="$t('import')" :dismissible="!isImporting">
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
        <RBtn type="cancel" color="cancel" variant="outline" :label="$t('cancel')" :disabled="isImporting" @click="isOpen = false" />
        <RBtn type="save" color="save" :label="$t('import')" :loading="isImporting || isParsing"
          :disabled="!result?.students.length> 0" @click="submit" />
    </template>
  </RModal>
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
    const { data, error } = await useHttp('/api/students/import', {
      method: 'POST',
      data: result.value.students
    })
    if (error.value) throw error.value
    isOpen.value = false
    toast.add({ title: t('saved'), color: 'success' })
    emit('imported')
  } catch (error) {
    toast.add({ title: error?.Message || t('something_went_wrong',"Error importing list"), description: error?.message ?? error?.Message, color: 'red' })
  } finally {
    isImporting.value = false
  }
}
</script>