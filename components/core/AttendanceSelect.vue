<template>
  <div class="custom-select-wrapper" @click="toggleDropdown" :class="{ open: isOpen }">
    <div class="select-trigger">
      <span class="selected-text">
        {{ selectedLabel || 'Select status' }}
      </span>
      <i class="ri-arrow-down-s-line dropdown-icon"></i>
    </div>

    <ul class="select-options" v-if="isOpen">
      <li
        v-for="type in options"
        :key="type.raw.Id"
        class="option-item"
        @click.stop="selectOption(type)"
      >
        <span
          class="color-dot"
          :style="{ backgroundColor: type.raw.ColorCode }"
        ></span>
        {{ type.raw.Name }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
  options: Array,
  modelValue: Number,
});
const emit = defineEmits(['update:modelValue', 'change']);

const isOpen = ref(false);
const selectedLabel = ref('');
const wrapperRef = ref(null);

watch(
  () => props.modelValue,
  (newVal) => {
    const found = props.options.find((o) => o.raw.Id === newVal);
    selectedLabel.value = found?.raw?.Name || '';
  },
  { immediate: true }
);

const toggleDropdown = () => {
  isOpen.value = !isOpen.value;
};

const selectOption = (type) => {
  emit('update:modelValue', type.raw.Id);
  emit('change', type.raw);
  selectedLabel.value = type.raw.Name;
  isOpen.value = false;
};

// ✅ Only close if click is outside
const handleClickOutside = (e) => {
  if (wrapperRef.value && !wrapperRef.value.contains(e.target)) {
    isOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});
onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>


<style lang="scss" scoped>
$dropdown-bg: #fff;
$dropdown-hover: #f0f0f0;
$dropdown-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);

.custom-select-wrapper {
  position: relative;
  width: 180px;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  user-select: none;

  .select-trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    background-color: var(--bg-wrapper);
    box-shadow: $dropdown-shadow;
    border-radius: 8px;
    transition: all 0.3s ease;
    font-size: 14px;

    .selected-text {
      color: var(--color-w-b-1);
    }

    .dropdown-icon {
      font-size: 18px;
      color: #666;
      transition: transform 0.2s ease;
    }
  }

  &.open .dropdown-icon {
    transform: rotate(180deg);
  }

  .select-options {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 4px;
    background: var(--bg-wrapper);
    box-shadow: $dropdown-shadow;
    border-radius: 8px;
    padding: 8px 0;
    z-index: 10;
    transition: all 0.3s ease;
    max-height: 250px;
    overflow-y: auto;

    .option-item {
      padding: 8px 12px;
      display: flex;
      align-items: center;
      font-size: 14px;
      color: var(--color-w-b-1);
      transition: background 0.2s ease;

      &:hover {
        background-color: var(--color-w-b-4);
      }

      .color-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        margin-right: 8px;
      }
    }
  }
}
</style>
