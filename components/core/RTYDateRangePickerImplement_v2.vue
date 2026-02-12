<template>
  <UPopover :popper="{ placement: 'bottom-start', offsetDistance: 8 }">
    <UButton
      icon="i-heroicons-calendar-days-20-solid"
      :label="dateRangeLabel"
      trailing-icon="i-heroicons-chevron-down-20-solid"
      color="gray"
      variant="outline"
      class="min-w-[250px] justify-between"
    />

    <template #panel="{ close }">
      <div class="p-3 w-full">
        <DatePicker
          v-model="localValue"
          is-range
          :columns="2"
          @close="close"
          class="shadow-none border-0"
        />
        <div class="flex justify-between mt-3">
          <UButton
            label="Cancel"
            color="gray"
            variant="ghost"
            @click="handleCancel(close)"
          />
          <UButton
            label="Apply"
            color="primary"
            @click="handleApply(close)"
          />
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import { DatePicker } from 'v-calendar'
import 'v-calendar/dist/style.css'
import { format } from 'date-fns'

const props = defineProps({
  modelValue: {
    type: Object as PropType<{ start: Date; end: Date }>,
    required: true,
    default: () => ({
      start: new Date(),
      end: new Date()
    })
  }
})

const emit = defineEmits(['update:modelValue', 'cancel'])

const localValue = ref({ ...props.modelValue })

// Format date range for display
const dateRangeLabel = computed(() => {
  return `${format(props.modelValue.start, 'MMM dd, yyyy')} - ${format(props.modelValue.end, 'MMM dd, yyyy')}`
})

// Sync from prop to local ref
watch(() => props.modelValue, (newVal) => {
  localValue.value = { ...newVal }
}, { deep: true })

const handleApply = (closeFn: () => void) => {
  emit('update:modelValue', localValue.value)
  closeFn()
}

const handleCancel = (closeFn: () => void) => {
  // Reset to original values
  localValue.value = { ...props.modelValue }
  emit('cancel')
  closeFn()
}
</script>

<style>
/* Custom v-calendar styles to match NuxtUI */
.vc-container {
  --vc-accent-50: rgb(var(--color-primary-50));
  --vc-accent-100: rgb(var(--color-primary-100));
  --vc-accent-200: rgb(var(--color-primary-200));
  --vc-accent-300: rgb(var(--color-primary-300));
  --vc-accent-400: rgb(var(--color-primary-400));
  --vc-accent-500: rgb(var(--color-primary-500));
  --vc-accent-600: rgb(var(--color-primary-600));
  --vc-accent-700: rgb(var(--color-primary-700));
  --vc-accent-800: rgb(var(--color-primary-800));
  --vc-accent-900: rgb(var(--color-primary-900));
  
  border: none !important;
  box-shadow: none !important;
}

.vc-highlight {
  background-color: rgb(var(--color-primary-500)) !important;
}

.vc-day-content:focus-visible {
  outline: 2px solid rgb(var(--color-primary-500));
  outline-offset: 2px;
}
</style>