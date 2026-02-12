<template>

   <div
    class="custom-tooltip-container"
    @mouseenter="show = true"
    @mouseleave="show = false"
  >
    <slot></slot>

    <transition
      name="tooltip"
      enter-active-class="tooltip-enter-active"
      enter-from-class="tooltip-enter-from"
      enter-to-class="tooltip-enter-to"
      leave-active-class="tooltip-leave-active"
      leave-from-class="tooltip-leave-from"
      leave-to-class="tooltip-leave-to"
    >
      <div
        v-if="show && !props.disabled"
        class="custom-tooltip"
        :class="positionClass"
        role="tooltip"
      >
        {{ text }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
interface Props {
  text: string
  position?: 'top' | 'bottom' | 'left' | 'right'
  disabled?: boolean
}

interface Props {
  text: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}

const props = withDefaults(defineProps<Props>(), {
  position: 'top',
  disabled: false
})

const show = ref(false)

const positionClass = computed(() => `tooltip-${props.position}`)
</script>

<style scoped lang="scss">
$tooltip-bg: #333; // Dark background for tooltip
$tooltip-text: #fff; // White text for tooltip
$tooltip-font-size: 9px;
$tooltip-padding: 6px 12px;
$tooltip-border-radius: 3px;
$tooltip-z-index: 9999; // High z-index to ensure visibility
$tooltip-margin: 8px;

.custom-tooltip-container {
  position: relative;
  display: inline-block;
  overflow: visible; // Ensure tooltip is not clipped
  //z-index: 999; // Higher than default elements
}

.custom-tooltip {
  position: absolute;
  background-color: var(--nokor-w-b-5) !important;
  color: var(--nokor-w-b-1);
  font-weight: 600;
  padding: $tooltip-padding;
  border-radius: 6px !important;
  font-size: 12px !important;
  white-space: nowrap;
  z-index: 999;

  // Updated box shadow for better visibility
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

  // Positioning styles
  &.tooltip-top {
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    margin-bottom: 1px;
  }

  &.tooltip-bottom {
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    margin-top: 1px;
  }

  &.tooltip-left {
    right: 100%;
    top: 50%;
    transform: translateY(-50%);
    margin-right: $tooltip-margin;
  }

  &.tooltip-right {
    left: 100%;
    top: 50%;
    transform: translateY(-50%);
    margin-left: $tooltip-margin;
  }
}

.tooltip-trigger {
  display: inline-block;
  cursor: pointer;

  &:focus {
    outline: none;
  }
}

// Transition styles
.tooltip-enter-active,
.tooltip-leave-active {
  transition: opacity 0.1s ease-out, transform 0.1s ease-out;
}

.tooltip-enter-from,
.tooltip-leave-to {
  opacity: 0;
  transform: translateY(10px); // Slight slide effect for all positions
}

.tooltip-enter-to,
.tooltip-leave-from {
  opacity: 1;
  transform: translateY(0);
}
</style>