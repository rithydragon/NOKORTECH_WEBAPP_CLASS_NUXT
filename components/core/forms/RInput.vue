<script setup>
defineOptions({ inheritAttrs: false })

// .trim and .number on the parent's v-model are applied by Vue on emit
const model = defineModel({ type: [String, Number], default: '' })

const props = defineProps({
  label: { type: String, default: undefined },
  name: { type: String, default: undefined }, // matches the UForm schema path
  description: { type: String, default: undefined },
  help: { type: String, default: undefined },
  hint: { type: String, default: undefined },
  // explicit default: an absent Boolean prop becomes `false` and would hide UForm errors
  error: { type: [String, Boolean], default: undefined },
  type: { type: String, default: 'text' },
  size: { type: String, default: 'md' },
  required: Boolean,
  disabled: Boolean,
  readonly: Boolean,
  clearable: Boolean
})

const emit = defineEmits(['clear'])
const attrs = useAttrs()
const slots = useSlots()

const revealed = ref(false)
const isPassword = computed(() => props.type === 'password')
const inputType = computed(() => (isPassword.value && revealed.value ? 'text' : props.type))
const inputAttrs = computed(() => {
  const { class: _, ...rest } = attrs // `class` styles the whole field, not the input
  return rest
})

const hasValue = computed(() => model.value !== '' && model.value != null)
const canClear = computed(() => props.clearable && hasValue.value && !props.disabled && !props.readonly)
const hasTrailing = computed(() => !!slots.trailing || canClear.value || isPassword.value)

function clear() {
  model.value = props.type === 'number' ? null : ''
  emit('clear')
}

// only class hooks here: the look lives in <style>
const groupUi = {
  label: { base: 'r-input__label' },
  description: 'r-input__muted',
  hint: 'r-input__muted',
  help: 'mt-2 r-input__muted'
}

const inputUi = {
  base: 'r-input__field',
  icon: { trailing: { pointer: '' } } // let the clear / reveal buttons receive clicks
}
</script>

<template>
  <div
    class="r-input"
    :class="[$attrs.class, { 'r-input--wide': canClear && (isPassword || $slots.trailing) }]"
  >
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
      <UInput
        v-bind="inputAttrs"
        v-model="model"
        :ui="inputUi"
        :type="inputType"
        :required="required"
        :disabled="disabled"
        :readonly="readonly"
      >
        <template v-if="$slots.leading" #leading>
          <slot name="leading" />
        </template>

        <template v-if="hasTrailing" #trailing>
          <div class="flex items-center gap-2">
            <UButton
              v-if="canClear"
              color="gray"
              variant="link"
              icon="i-ri-close-circle-line"
              :padded="false"
              aria-label="Clear"
              @click="clear"
            />
            <UButton
              v-if="isPassword"
              color="gray"
              variant="link"
              :icon="revealed ? 'i-ri-eye-off-line' : 'i-ri-eye-line'"
              :padded="false"
              :disabled="disabled"
              :aria-label="revealed ? 'Hide password' : 'Show password'"
              :aria-pressed="revealed"
              @click="revealed = !revealed"
            />
            <slot name="trailing" />
          </div>
        </template>
      </UInput>
    </RFormGroup>
  </div>
</template>

<style lang="scss">
// not scoped: everything is namespaced under .r-input
.r-input {
  $root: &;

  label#{$root}__label {
    color: var(--c-text);
    font-weight: 500;
  }

  #{$root}__muted {
    color: var(--c-muted);
  }

  // element + class outranks Nuxt UI utilities without !important
  input#{$root}__field {
    border-radius: 11px !important;
    background-color: var(--bg-wrapper);
    color: var(--c-text);
    border: 1px solid var(--color-w-b-4);
    box-shadow: none;
    // box-shadow: inset 0 0 0 1px var(--color-w-b-4);
    transition: box-shadow 150ms ease;
    height:35px !important;

    &::placeholder {
      color: var(--c-muted);
    }

    // &:focus {
    //   box-shadow: inset 0 0 0 1px var(--c-accent);
    // }

    // Nuxt UI adds this class in the error state
    &.ring-red-500 {
      box-shadow: inset 0 0 0 1px #ef4444;

      &:focus {
        box-shadow: inset 0 0 0 2px #ef4444;
      }
    }
  }

  &--wide input#{$root}__field {
    padding-inline-end: 5rem;
  }
}
</style>