<script setup>
// `class`, `v-model:open` and other attributes fall through to UPopover
const props = defineProps({
  placement: { type: String, default: 'bottom-end' },
  offset: { type: Number, default: 10 },
  mode: { type: String, default: 'click', validator: v => ['click', 'hover'].includes(v) },
  disabled: Boolean
})

// read once by UPopover on mount
const popper = { placement: props.placement, offsetDistance: props.offset }

const popoverUi = {
  wrapper: 'r-popover',
  base: 'r-popover__panel',
  transition: {
    enterFromClass: 'opacity-0 -translate-y-1.5 scale-[0.98]',
    enterToClass: 'opacity-100 translate-y-0 scale-100',
    leaveFromClass: 'opacity-100 translate-y-0 scale-100',
    leaveToClass: 'opacity-0 -translate-y-1.5 scale-[0.98]'
  }
}
</script>

<template>
  <UPopover :mode="mode" :disabled="disabled" :popper="popper" :ui="popoverUi">
    <template #default="{ open }">
      <slot :open="open" />
    </template>

    <template #panel="{ close }">
      <slot name="panel" :close="close" />
    </template>
  </UPopover>
</template>

<style lang="scss">
// not scoped: everything is namespaced under .r-popover
// consumers theme it with the --r-popover-* variables
div.r-popover {
  display: inline-flex;

  div.r-popover__panel {
    border-radius: var(--r-popover-radius, 0.75rem);
    background-color: var(--r-popover-bg, var(--bg-wrapper));
    box-shadow:
      0 0 0 1px var(--r-popover-border, var(--nokor-w-b-3)),
      0 14px 36px rgb(0 0 0 / 0.14);
  }
}
</style>
<!-- 
<template>
  <Popover v-slot="{ open }" class="r-popover">
    <PopoverButton as="template">
      <slot :open="open" />
    </PopoverButton>

    <transition name="r-popover">
      <PopoverPanel v-slot="{ close }" class="r-popover__panel" :class="panelClass">
        <slot name="panel" :close="close" />
      </PopoverPanel>
    </transition>
  </Popover>
</template>

<script setup>
// Headless UI, not UPopover: its slots differ between Nuxt UI 2 and 4
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'

defineProps({
  panelClass: { type: String, default: '' }
})
</script>

<style lang="scss">
// theme with the --r-popover-* variables
.r-popover {
  position: relative;
  display: inline-flex;
}

.r-popover__panel {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 100;
  border-radius: var(--r-popover-radius, 0.75rem);
  background: var(--r-popover-bg, var(--bg-wrapper));
  box-shadow:
    0 0 0 1px var(--r-popover-border, var(--nokor-w-b-3)),
    0 14px 36px rgb(0 0 0 / 0.14);
}

.r-popover-enter-active,
.r-popover-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.r-popover-enter-from,
.r-popover-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style> -->