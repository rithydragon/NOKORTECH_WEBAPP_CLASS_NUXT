<template>
  <div class="rsr-wrap">
    <!-- Nuxt UI 2: USelect is a native <select>, so the styled dropdown is USelectMenu -->
    <USelectMenu
      v-if="mode === 'nuxtui'"
      :model-value="model"
      :options="options"
      value-attribute="value"
      option-attribute="label"
      :disabled="isLocked"
      :popper="{ placement: 'top', offsetDistance: 4 }"
      :ui="triggerUi"
      :ui-menu="menuUi"
      trailing-icon="i-ri-arrow-down-s-line"
      @update:model-value="select"
    >
      <template #label>{{ formatNumber(model) }}</template>
      <template #option="{ option }">{{ formatNumber(option.value) }}</template>
    </USelectMenu>

    <!-- Flowbite (default) -->
    <fwb-dropdown
      v-else
      placement="top"
      class="rty-popup-drop-record"
      close-inside
      @show="isOpen = true"
      @hide="isOpen = false"
    >
      <template #trigger>
        <div class="trigger" :class="{ disabled: loading }">
          <span>
            {{ formatNumber(model) }}
            <i class="ri-arrow-down-s-line" :class="{ isShow: isOpen }" />
          </span>
        </div>
      </template>

      <FwbListGroup class="popup">
        <div
          v-for="item in items"
          :key="item"
          class="item"
          :class="{ active: model === item, disabled: isDisabled(item) }"
          :aria-disabled="isDisabled(item)"
          @click="select(item)"
        >
          <span>{{ formatNumber(item) }}</span>
        </div>
      </FwbListGroup>
    </fwb-dropdown>
  </div>
</template>

<script setup>
const model = defineModel()

const props = defineProps({
  loading: { type: Boolean, default: false },
  mode: { type: String, default: 'flowbite' }, // 'flowbite' | 'nuxtui'
  items: { type: Array, default: () => [10, 20, 50, 100] },
  // disables sizes above the first one that fits all records; null = unknown
  total: { type: Number, default: null },
  // extra Nuxt UI `ui` keys for the trigger (nuxtui mode)
  ui: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['select'])
const isOpen = ref(false)

const maxEnabled = computed(() => {
  if (props.total == null) return Infinity
  if (props.total <= 0) return 0
  return [...props.items].map(Number).sort((a, b) => a - b).find(n => n >= props.total) ?? Infinity
})

// the current size is never disabled: total can shrink after a filter
const isDisabled = n => Number(n) > maxEnabled.value && n !== model.value
const isLocked = computed(() => props.loading || props.total === 0)

const options = computed(() =>
  props.items.map(n => ({ value: n, label: String(n), disabled: isDisabled(n) }))
)

function select(value) {
  if (isDisabled(value)) return
  model.value = value
  emit('select', value)
}

const triggerUi = computed(() => ({ base: 'rsr-u-base', ...props.ui }))

const menuUi = {
  base: 'rsr-u-content',
  option: {
    base: 'rsr-u-item',
    active: 'is-active',
    selected: 'is-selected',
    selectedIcon: { wrapper: 'hidden' }
  }
}
</script>

<style lang="scss">
// not scoped (Flowbite renders outside this subtree), namespaced under .rsr-wrap
.rsr-wrap {
  display: inline-flex;
  align-items: center;
  margin-right: 5px;
  user-select: none;
  font-family: var(--font-fallback);

  // ── Nuxt UI mode: element + class outranks Nuxt UI utilities ──
  button.rsr-u-base {
    width: 60px;
    height: 32px;
    padding: 0 22px 0 10px;
    border-radius: 10px;
    font-size: 13px;
    color: var(--color-w-b-1);
    background: var(--color-primary, var(--bg-surface));
    box-shadow: inset 0 0 0 1px var(--c-border, rgb(255 140 66 / 0.16));

    &:hover:not(:disabled) { background: var(--color-primary-hover, rgb(133 129 127 / 0.2)); }
    &:disabled { opacity: 0.5; cursor: not-allowed; }

    // chevron
    > span:last-child { padding-inline: 0 6px; }
    > span:last-child > * { width: 14px; height: 14px; transition: transform var(--t-fast) var(--ease-out); }
  }

  [aria-expanded='true'] button.rsr-u-base > span:last-child > * { transform: rotate(180deg); }

  ul.rsr-u-content {
    width: 60px;
    padding: 6px 0;
    border-radius: 10px;
    background: var(--bg-wrapper, var(--bg-surface));
    box-shadow: 0 2px 10px rgb(0 0 0 / 0.12);
  }

  li.rsr-u-item {
    justify-content: center;
    height: 25px;
    padding: 0;
    border-radius: 0;
    font-size: 13px;
    color: var(--color-w-b-1);
    background: transparent;
    cursor: pointer;

    &.is-active,
    &.is-selected { color: var(--c-accent); }

    &[aria-disabled='true'] { opacity: 0.35; cursor: not-allowed; }
  }

  // ── Flowbite mode ──
  .rty-popup-drop-record {
    display: flex;
    position: relative;

    .trigger {
      width: 60px;
      height: 32px;
      padding: 0 8px 0 10px;
      border-radius: 10px;
      color: var(--color-w-b-1);
      background: var(--bg-content, var(--bg-surface));
      cursor: pointer;
      transition: background var(--t-fast) var(--ease-out);

      &:hover { background: color-mix(in srgb, var(--c-accent) 6%, var(--bg-surface)); }
      &.disabled { pointer-events: none; opacity: 0.5; }

      span {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 100%;
        font-size: 13px;
        pointer-events: none;
      }

      i {
        transition: transform 0.2s ease-in-out;
        &.isShow { transform: rotate(180deg); }
      }
    }

    .popup {
      position: absolute;
      bottom: 4px;
      display: flex;
      flex-direction: column;
      width: 60px;
      min-width: 60px;
      padding: 6px 0;
      border: none;
      border-radius: 10px;
      background: var(--bg-content, var(--bg-surface));
      box-shadow: 0 6px 20px rgb(0 0 0 / 0.18);
      transform: translateY(6px);
      animation: rsr-ani-up 0.2s ease-in-out;
    }

    .item {
      display: flex;
      align-items: center;
      height: 25px;
      padding: 0 16px;
      font-size: 13px;
      color: var(--color-w-b-1);
      cursor: pointer;
      transition: color 0.25s ease-in-out;

      &:hover,
      &.active { color: var(--c-accent); }
      &.disabled { opacity: 0.35; pointer-events: none; }
    }
  }
}

.rty-content .rsr-wrap,
.rty-modal .rsr-wrap {
  .trigger,
  .popup { background: var(--bg-surface); }
}

@keyframes rsr-ani-up {
  from { transform: translateY(0); opacity: 0; }
  to { transform: translateY(6px); opacity: 1; }
}
</style>