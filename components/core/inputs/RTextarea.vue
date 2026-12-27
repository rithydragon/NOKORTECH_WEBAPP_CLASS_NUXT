<script setup>
defineOptions({ inheritAttrs: false })

// .trim on the parent's v-model is applied by Vue on emit
const model = defineModel({ type: String, default: '' })

const props = defineProps({
  label: { type: String, default: undefined },
  name: { type: String, default: undefined }, // matches the UForm schema path
  description: { type: String, default: undefined },
  help: { type: String, default: undefined },
  hint: { type: String, default: undefined },
  // explicit default: an absent Boolean prop becomes `false` and would hide UForm errors
  error: { type: [String, Boolean], default: undefined },
  size: { type: String, default: 'md' },
  rows: { type: [Number, String], default: 3 },
  maxrows: { type: [Number, String], default: 0 }, // 0 = no limit when autoresize is on
  maxlength: { type: [Number, String], default: undefined },
  autoresize: Boolean,
  showCount: Boolean,
  required: Boolean,
  disabled: Boolean,
  readonly: Boolean
})

// APIs often return null for empty text
const length = computed(() => model.value?.length ?? 0)

// only class hooks here: the look lives in <style>
const groupUi = {
  label: { base: 'r-textarea__label' },
  description: 'r-textarea__muted',
  hint: 'r-textarea__muted',
  help: 'mt-2 r-textarea__muted'
}

const textareaUi = { base: 'r-textarea__field' }
</script>

<template>
  <div class="r-textarea" :class="$attrs.class">
    <UFormGroup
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
      <UTextarea
        v-bind="{ ...$attrs, class: undefined }"
        :model-value="model ?? ''"
        :ui="textareaUi"
        :rows="Number(rows)"
        :maxrows="Number(maxrows)"
        :maxlength="maxlength"
        :autoresize="autoresize"
        :required="required"
        :disabled="disabled"
        :readonly="readonly"
        @update:model-value="model = $event"
      />
    </UFormGroup>

    <p v-if="showCount" class="r-textarea__count">
      {{ length }}<template v-if="maxlength"> / {{ maxlength }}</template>
    </p>
  </div>
</template>

<style lang="scss">
// not scoped: everything is namespaced under .r-textarea
.r-textarea {
  $root: &;

  label#{$root}__label {
    color: var(--c-text);
    font-weight: 500;
  }

  #{$root}__muted {
    color: var(--c-muted);
  }

  textarea#{$root}__field {
    border-radius: 13px;
    background-color: var(--bg-wrapper);
    color: var(--c-text);
    box-shadow: inset 0 0 0 1px var(--nokor-w-b-3);
    transition: box-shadow 150ms ease;
    resize: vertical;
    border: 1px solid var(--c-muted);

    &::placeholder {
      color: var(--c-muted);
    }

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

  #{$root}__count {
    margin-top: 0.25rem;
    text-align: end;
    font-size: 0.75rem;
    color: var(--c-muted);
  }
}
</style>