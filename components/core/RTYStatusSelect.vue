<template>
  <div class="rty-select" ref="dropdownRef">
    <div class="rty-select__toggle" @click="toggle">
      <!-- Leading Slot -->
      <slot name="leading" :item="selectedOption" />
      <span>{{ selectedLabel }}</span>
      <svg
        class="rty-select__icon"
        :class="{ open: open }"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </div>

    <transition name="fade-slide">
      <div v-if="open" class="rty-select__dropdown">
        <ul>
          <li
            v-for="option in mappedOptions"
            :key="option.value"
            class="rty-select__option"
            @click.stop="() => select(option.value)"
          >
            <!-- Option Slot -->
            <slot name="option" :item="option">
              {{ option.label }}
            </slot>
          </li>
        </ul>
      </div>
    </transition>
  </div>
</template>


<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'

const props = defineProps({
  modelValue: [String, Number],
  options: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update:modelValue', 'change'])

const open = ref(false)
const dropdownRef = ref(null)

const toggle = () => {
  open.value = !open.value
}

const close = () => {
  open.value = false
}
const selectedOption = computed(() =>
  mappedOptions.value.find((opt) => opt.value === props.modelValue) || null
)
// Normalize both static and dynamic data
const mappedOptions = computed(() => {
  return props.options.map((opt) => {
    if (typeof opt === 'object') {
      return {
        value: opt.value ?? '',
        label: opt.label ?? '',
      }
    }
    return {
      value: opt,
      label: String(opt),
    }
  })
})

const selectedLabel = computed(() => {
  const found = mappedOptions.value.find((opt) => opt.value === props.modelValue)
  return found?.label || 'Select'
})

function select(value) {
  emit('update:modelValue', value)
  emit('change', value)
  // Delay close to avoid dropdown flicker
  setTimeout(close, 150)
}

const handleClickOutside = (e) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    close()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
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
