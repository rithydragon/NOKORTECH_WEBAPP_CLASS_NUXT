<template>
  <div class="dynamic-select-wrapper">
    <USelect
      v-model="internalValue"
      :options="mappedOptions"
      :placeholder="placeholder"
      :searchable="true"
      :clearable="mergedClearable"
      @change="handleChange"
    />

    <div v-if="error" class="error-message">{{ error }}</div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useFetch } from '#app' // Nuxt 3 compatible

const props = defineProps({
  modelValue: [String, Number, Object],
  api: {
    type: Object,
    default: null // { url: '', method: 'GET' or 'POST' }
  },
  options: {
    type: Array,
    default: () => [] // [{ value, text, pk }]
  },
  pk: {
    type: String,
    default: 'value'
  },
  labelAttribute: {
    type: String,
    default: 'text'
  },
  pkAttribute: {
    type: String,
    default: 'pk'
  },
  placeholder: {
    type: String,
    default: 'Select option'
  },
  allowClear: {
    type: Boolean,
    default: false
  },
  showClear: {
    type: Boolean,
    default: false
  },
  canClear: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const internalValue = ref(props.modelValue)
const fetchedOptions = ref([])
const error = ref(null)

const mergedClearable = computed(() => props.allowClear || props.showClear || props.canClear)

const mappedOptions = computed(() => {
  const source = props.api ? fetchedOptions.value : props.options
  return source.map(item => ({
    label: item[props.labelAttribute],
    value: item[props.pk],
    pk: item[props.pkAttribute] ?? item[props.pk]
  }))
})

const loadOptions = async () => {
  if (!props.api || !props.api.url) return

  try {
    const { data, error: fetchError } = await useFetch(props.api.url, {
      method: props.api.method || 'GET'
    })

    if (fetchError.value) throw fetchError.value
    if (!Array.isArray(data.value)) throw new Error('Expected array in API response')

    fetchedOptions.value = data.value
  } catch (err) {
    error.value = 'Failed to load options'
    console.error('DynamicSelect loadOptions error:', err)
  }
}

const handleChange = (selected) => {
  emit('update:modelValue', selected)
  emit('change', selected)
}

// Watch for external modelValue updates
watch(() => props.modelValue, (newVal) => {
  internalValue.value = newVal
})

// Load API options if applicable
onMounted(() => {
  if (props.api?.url) {
    loadOptions()
  }
})
</script>

<style lang="scss" scoped>
.dynamic-select-wrapper {
  position: relative;
  width: 100%;
  .error-message {
    color: #e53935;
    font-size: 0.85rem;
    margin-top: 0.25rem;
  }
}
</style>
