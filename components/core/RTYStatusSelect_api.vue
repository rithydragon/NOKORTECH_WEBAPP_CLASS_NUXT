<template>
  <div class="rty-select" ref="dropdownRef">
    <div class="rty-select__toggle" @click="toggle">
      <!-- Leading Slot -->
      <slot name="leading" :selected="selectedOption" />
      <span>{{ selectedLabel }}</span>
      <!-- Loading Spinner -->
      <div v-if="loading" class="absolute right-2 top-1/2 transform -translate-y-1/2">
        <svg class="animate-spin h-4 w-4 text-gray-500" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
          <path class="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      </div>
    </div>

   --- {{combinedOptions}}
    <transition name="fade-slide">
      <div v-if="open" class="rty-select__dropdown">
        <ul>
          <li
            v-for="option in combinedOptions"
            :key="option.value"
            class="rty-select__option"
            @click.stop="() => select(option.value)"
            :disabled="disabled || loading"
          >
            <!-- Option Slot -->
            <slot name="option" :option="option">
              {{ option.label }}
            </slot>
          </li>
        </ul>
      </div>
    </transition>
  </div>
</template>


<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watchEffect } from 'vue'
const props = defineProps({
  modelValue: [String, Number, Object],
  api: {
    type: Object,
    default: () => ({ url: '', method: 'GET' })
  },
  options: {
    type: Array,
    default: () => []
  },
  disabled: Boolean
})

const emit = defineEmits(['update:modelValue', 'change'])

const internalValue = ref(props.modelValue)
const apiOptions = ref([])
const loading = ref(false)
const open = ref(false)
const dropdownRef = ref(null)

watchEffect(() => {
  internalValue.value = props.modelValue
})

watchEffect(() => {
  emit('update:modelValue', internalValue.value)
  emit('change', internalValue.value)
})

const toggle = () => { open.value = !open.value }
const close = () => { open.value = false }

const getDataApi = async () => {
  if (!props.api?.url) return

  loading.value = true
  try {
    const { data, error } = await useHttp(props.api.url, { method: props.api.method || 'GET' })
    if (error) {
      console.error('API Error:', error)
    } else {
      // Normalize API response to expected { value, label } format
      apiOptions.value = data.map(item => ({
        value: item.Code || item.value || item.id || '',
        label: item.Name || item.label || ''
      }))
    }
  } catch (err) {
    console.error('Unexpected Error:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (props.api?.url) getDataApi()
  document.addEventListener('click', handleClickOutside)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})

const handleClickOutside = (e) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    close()
  }
}

const selectedOption = computed(() =>
  combinedOptions.value.find(opt => opt.value === props.modelValue) || null
)

const selectedLabel = computed(() => selectedOption.value?.label || 'Select')

// Final options used in rendering
const combinedOptions = computed(() => {
  if (props.api?.url) {
    return apiOptions.value
  } else {
    return props.options.map(opt => {
      if (typeof opt === 'object') {
        return {
          value: opt.value ?? '',
          label: opt.label ?? ''
        }
      }
      return {
        value: opt,
        label: String(opt)
      }
    })
  }
})

function select(value) {
  emit('update:modelValue', value)
  emit('change', value)
  setTimeout(close, 150)
}
</script>


<style scoped lang="scss">
.rty-select {
  position: relative;
  width: 100%;

  &__toggle {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #ffffff;
    border: 1px solid #d1d5db;
    padding: 8px 12px;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
    transition: background-color 0.2s ease-in-out;

    &:hover {
      background-color: #f3f4f6;
    }
  }

  &__icon {
    width: 16px;
    height: 16px;
    color: #6b7280;
    transition: transform 0.2s ease-in-out;

    &.open {
      transform: rotate(180deg);
    }
  }

  &__dropdown {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background-color: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.08);
    z-index: 50 !important;
    padding: 4px 0;
    min-width: 160px !important;
    max-width: 300px !important;
  }

  &__option {
    padding: 8px 12px;
    font-size: 14px;
    cursor: pointer;
    text-align: left;
    transition: background-color 0.2s ease-in-out;

    &:hover {
      background-color: #f3f4f6;
    }
  }
}

// Transition
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.2s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(-5px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>


<!-- <RTYSelect v-model="status" :options="[{ value: 'P', label: 'Present' }, { value: 'A', label: 'Absent' }]" />
<RTYSelect
  v-model="studentStatus"
  :api="{ url: '/api/attendance_type/list', method: 'POST' }"
  @change="onChange"
/> -->
