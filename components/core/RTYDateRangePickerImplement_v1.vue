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
          @dayclick="handleDayClick"
          class="shadow-none border-0"
        />
        <!-- <DatePicker
          v-model="localValue"
          is-range
          :columns="2"
          @dayclick="handleDayClick"
          @close="close"
          class="shadow-none border-0"
        /> -->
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
  // modelValue: {
  //   type: Object as PropType<{ start: Date; end: Date }>,
  //   required: true,
  //   default: () => ({
  //     const today = new Date()
  //     start: new Date(),
  //     end: new Date()
  //   })
  // },
  modelValue: {
    type: Object as PropType<{ start: Date; end: Date }>,
    default: () => {
      const today = new Date()
      return {
        start: today,
        end: today
      }
    }
  },
  autoApply: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue', 'cancel'])
const popover = ref<any>(null)
// const localValue = ref({ ...props.modelValue })
const isRangeComplete = ref(false)

// Initialize with today's date by default
const localValue = ref({
  start: props.modelValue?.start || new Date(),
  end: props.modelValue?.end || new Date()
})

// Format date range for display
const dateRangeLabel1 = computed(() => {
  return `${format(props.modelValue.start, 'MMM dd, yyyy')} - ${format(props.modelValue.end, 'MMM dd, yyyy')}`
})

// Format date range for display
const dateRangeLabel = computed(() => {
  const start = localValue.value.start ? format(localValue.value.start, 'MMM dd, yyyy') : 'Select start'
  const end = localValue.value.end ? format(localValue.value.end, 'MMM dd, yyyy') : 'Select end'
  return `${start} - ${end}`
})

// Handle day selection
const handleDayClick1 = (closeFn: () => void) => {
  if (!props.autoApply) return
  
   // Update local value
  if (!localValue.value.start || (localValue.value.start && localValue.value.end)) {
    localValue.value = { start: day.date, end: null }
  } else {
    localValue.value.end = day.date
  }

  // // Check if range is complete (both start and end selected)
  // if (localValue.value.start && localValue.value.end) {
  //   isRangeComplete.value = true
  //   emit('update:modelValue', localValue.value)
  //   closeFn()
  // }
  
  // Only auto-apply when both dates are selected
  if (localValue.value.start && localValue.value.end) {
    isRangeComplete.value = true
    emit('update:modelValue', {
      start: localValue.value.start,
      end: localValue.value.end
    })
    // Don't close the popover here
  }
  // else {
  //   isRangeComplete.value = false
  // }
}

const handleDayClick = (day: any) => {
  if (!props.autoApply) return
  
  // Check if range is complete (both start and end selected)
  if (localValue.value.start && localValue.value.end) {
    isRangeComplete.value = true
    emit('update:modelValue', localValue.value)
  }
}

// Sync from prop to local ref
watch(() => props.modelValue, (newVal) => {
  localValue.value = { ...newVal }
  isRangeComplete.value = false
}, { deep: true })

const handleApply = (closeFn: () => void) => {
  // emit('update:modelValue', localValue.value)
   emit('update:modelValue', {
    start: localValue.value.start,
    end: localValue.value.end || localValue.value.start
  })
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