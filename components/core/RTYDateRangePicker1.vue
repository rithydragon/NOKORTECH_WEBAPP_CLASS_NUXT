<script setup lang="ts">
import { ref } from 'vue'
import { format } from 'date-fns'
import VueDatePicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'

const dateRange = ref<[Date, Date]>([new Date(), new Date()])

defineExpose({
  dateRange
})
</script>

<template>
  <div class="rty-date-range-container">
    <VueDatePicker
      v-model="dateRange"
      range
      :enable-time-picker="false"
      :auto-apply="true"
      :close-on-auto-apply="true"
      :dark="false"
      class="rty-date-range-picker"
    >
      <template #trigger>
        <button class="rty-date-range-trigger">
          <i class="ri-calendar-line"></i>
          <span>
            {{ format(dateRange[0], 'MMM d, yyyy') }} - {{ format(dateRange[1], 'MMM d, yyyy') }}
          </span>
          <i class="ri-arrow-down-s-line"></i>
        </button>
      </template>
    </VueDatePicker>
  </div>
</template>

<style lang="scss">
// Base variables
$primary-color: #4361ee;
$primary-hover: #3a56d4;
$text-color: #2b2d42;
$border-color: #e2e8f0;
$shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
$radius: 0.5rem;

// Dark mode variables
.dark-mode {
  $primary-color: #4f46e5;
  $primary-hover: #4338ca;
  $text-color: #f3f4f6;
  $border-color: #374151;
}

.rty-date-range-container {
  font-family: 'Inter', sans-serif;
  position: relative;

  .rty-date-range-trigger {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background-color: white;
    border: 1px solid $border-color;
    border-radius: $radius;
    color: $text-color;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    box-shadow: $shadow;

    &:hover {
      border-color: $primary-color;
    }

    i {
      font-size: 1rem;
      color: $primary-color;
    }
  }

  .dp__main {
    font-family: inherit;
  }

  .dp__instance_calendar {
    border-radius: $radius;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    border: 1px solid $border-color;
  }

  .dp__range_between {
    background: rgba($primary-color, 0.1);
    border-color: rgba($primary-color, 0.2);
  }

  .dp__active_date {
    background: $primary-color;
    color: white;
  }

  .dp__today {
    border-color: $primary-color;
  }

  .dp__action_buttons {
    border-top: 1px solid $border-color;
  }

  .dp__selection_preview {
    color: $primary-color;
  }
}

// Dark mode styles
.dark-mode {
  .rty-date-range-trigger {
    background-color: #1f2937;
    border-color: $border-color;
    color: #f3f4f6;

    &:hover {
      border-color: $primary-color;
    }
  }

  .dp__instance_calendar {
    background-color: #1f2937;
    border-color: $border-color;
    color: #f3f4f6;
  }

  .dp__cell_inner {
    color: #f3f4f6;
  }

  .dp__calendar_header_item {
    color: #9ca3af;
  }

  .dp__action_buttons {
    border-top-color: $border-color;
  }
}
</style>