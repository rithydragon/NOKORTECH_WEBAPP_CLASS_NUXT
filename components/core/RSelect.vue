<script setup>
defineOptions({ inheritAttrs: false })

const model = defineModel({ type: [String, Number, Boolean, Object, Array], default: null })

const props = defineProps({
  options: { type: Array, default: () => [] }, // strings, numbers or objects
  optionAttribute: { type: String, default: 'label' },
  valueAttribute: { type: String, default: 'value' },
  label: { type: String, default: undefined },
  name: { type: String, default: undefined }, // matches the UForm schema path
  description: { type: String, default: undefined },
  help: { type: String, default: undefined },
  hint: { type: String, default: undefined },
  // explicit default: an absent Boolean prop becomes `false` and would hide UForm errors
  error: { type: [String, Boolean], default: undefined },
  size: { type: String, default: 'md' },
  placeholder: { type: String, default: 'Select…' },
  required: Boolean,
  disabled: Boolean,
  multiple: Boolean,
  searchable: Boolean,
  clearable: { type: Boolean, default: true},
  loading: Boolean
})

const emit = defineEmits(['clear'])

// primitive options are their own value and label
// an empty list counts as objects, so an async value shows the placeholder, not a raw id
const isObjectList = computed(() => !['string', 'number', 'boolean'].includes(typeof props.options[0]))

const selectedText = computed(() => {
  const values = props.multiple ? model.value ?? [] : [model.value]
  return values
    .map((value) => {
      if (!isObjectList.value) return value
      return props.options.find(o => o[props.valueAttribute] === value)?.[props.optionAttribute]
    })
    .filter(text => text !== undefined && text !== null && text !== '')
    .join(', ')
})

const canClear = computed(() => props.clearable && !props.disabled && selectedText.value !== '')

function clear() {
  model.value = props.multiple ? [] : null
  emit('clear')
}

// only class hooks here: the look lives in <style>
const groupUi = {
  label: { base: 'r-select__label' },
  description: 'r-select__muted',
  hint: 'r-select__muted',
  help: 'mt-2 r-select__muted'
}

const selectUi = { base: 'r-select__field' }

const menuUi = {
  base: 'r-select__menu',
  input: 'r-select__search',
  empty: 'r-select__muted',
  option: { base: 'r-select__option', active: 'is-active', empty: 'r-select__muted' }
}
</script>

<template>
  <div class="r-select" :class="[$attrs.class, { 'r-select--clearable': canClear }]">
    <RFormGroup
      :ui="groupUi"
      :label="label"
      :name="name"
      :description="description"
      :help="help"
      :hint="hint"
      :error="error"
      :size="size"
      :required="required"
    >
      <div class="r-select__control">
        <USelectMenu
          v-bind="{ ...$attrs, class: undefined }"
          v-model="model"
          :options="options"
          :option-attribute="optionAttribute"
          :value-attribute="isObjectList ? valueAttribute : undefined"
          :multiple="multiple"
          :searchable="searchable"
          :loading="loading"
          :disabled="disabled"
          :required="required"
          :ui="selectUi"
          :ui-menu="menuUi"
          :popper="{ placement: 'bottom-start' }"
        >
          <template v-if="$slots.leading" #leading>
            <slot name="leading" />
          </template>

          <template #label>
            <span class="block truncate" :class="{ 'r-select__muted': !selectedText }">
              {{ selectedText || placeholder }}
            </span>
          </template>

          <template v-if="$slots.option" #option="slotProps">
            <slot name="option" v-bind="slotProps" />
          </template>
        </USelectMenu>

        <!-- sibling of the trigger: a button must not be nested in a button -->
        <button
          v-if="canClear"
          type="button"
          class="r-select__clear"
          aria-label="Clear selection"
          @click="clear"
        >
          <UIcon name="i-ri-close-circle-line" />
        </button>
      </div>
    </RFormGroup>
  </div>
</template>

<style lang="scss">
// not scoped: everything is namespaced under .r-select
.r-select {
  $root: &;

  label#{$root}__label {
    color: var(--c-text);
    font-weight: 500;
  }

  #{$root}__muted {
    color: var(--c-muted);
  }

  #{$root}__control {
    position: relative;
  }

  button#{$root}__field {
    width: 100%;
    border-radius: 12px;
    background-color: var(--bg-wrapper);
    color: var(--c-text);
    box-shadow: inset 0 0 0 1px var(--color-w-b-4);
    transition: box-shadow 150ms ease;
    border: 1px solid var(--color-w-b-5);
    height:38px !important;

    &:focus {
      box-shadow: inset 0 0 0 2px var(--c-accent);
    }

    // Nuxt UI adds this class in the error state
    &.ring-red-500 {
      box-shadow: inset 0 0 0 1px #ef4444;

      &:focus {
        box-shadow: inset 0 0 0 2px #ef4444;
      }
    }
  }

  &--clearable button#{$root}__field {
    padding-inline-end: 4rem;
  }

  #{$root}__clear {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 2.25rem;
    margin-block: auto; // centers a fixed-height absolute element
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    color: var(--c-muted);

    &:hover {
      color: var(--c-accent);
      background-color: color-mix(in srgb, var(--c-accent) 10%, transparent);
    }

    &:focus-visible {
      outline: 1px solid var(--c-accent);
    }
  }

  #{$root}__menu {
    border-radius: 0.5rem;
    background-color: var(--bg-content);
    z-index: 19999999999999999999999 !important;
    box-shadow: 0 0 0 1px var(--nokor-w-b-3), 0 10px 15px -3px rgb(0 0 0 / 0.1);
  }

  input#{$root}__search {
    background-color: var(--bg-content);
    border-bottom: 1px solid var(--c-muted);
    color: var(--c-text);
  }

  li#{$root}__option {
    color: var(--c-text);

    &.is-active {
      background-color: color-mix(in srgb, var(--c-accent) 10%, transparent);
      color: var(--c-accent);
    }
  }
}
</style>