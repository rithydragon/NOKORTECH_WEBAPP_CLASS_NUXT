<template>
  <!-- one field layout, shared by the tabbed and plain forms -->
  <DefineFields v-slot="{ list }">
    <div v-for="(row, r) in toRows(list)" :key="r" :class="['grid gap-2', row.length > 1 && 'grid-cols-2']">
      <RFormGroup v-for="field in row" :key="field.name" :label="field.label" :name="field.name"
        :required="field.required" class="w-full">
        <RInputForm v-model:state="state" :input="field" :ref="el => setRefInput(el, field.name)" />
      </RFormGroup>
    </div>
  </DefineFields>

  <Popover class="relative" v-slot="{ open }">
    <RTooltip :text="$t('filter')">
      <PopoverButton class="r-btn-filter" :aria-label="$t('filter')">
        <i class="ri-equalizer-2-line" aria-hidden="true" />
      </PopoverButton>
    </RTooltip>

    <PopoverPanel v-slot="{ close }" class="r-filter-panel" :class="props.class">
      <!-- PopoverPanel stays mounted when closed, so hook an element inside it:
           this covers every way of opening and closing (click, keyboard, Esc, outside) -->
      <div class="r-filter-header" @vue:mounted="onPanelOpen" @vue:unmounted="onPanelClose">
        <h3 class="font-medium text-sm">{{ $t('filter') }}</h3>
        <button type="button" :aria-label="$t('close')" @click="onCancel(close)">
          <i class="ri-close-fill" aria-hidden="true" />
        </button>
      </div>

      <div class="r-filter-body">
        <slot>
          <RForm ref="refForm" :state="state" class="space-y-3 grid items-center" :class="width">
            <RTab v-if="isNotEmpty(tabs?.items)" ref="refTabs" :items="tabs.items" :ui="tabs.ui"
              :orientation="tabs.orientation" :defaultIndex="tabs.defaultIndex" @onChange="v => tabs.onChange?.(v)">
              <template #item="{ item }">
                <div class="space-y-2">
                  <Fields :list="item.inputs" />
                </div>
              </template>
            </RTab>
            <Fields v-else :list="fields" />
          </RForm>
        </slot>
      </div>

      <div class="r-filter-footer">
        <RBtn type="cancel" :noIcon="true" :label="$t('close')" :isLabelBold="true" size="xs" variant="solid"
          @click="onCancel(close)" />
        <RBtn type="apply" :noIcon="true" :label="$t('apply')" :isLabelBold="true" size="xs" variant="solid"
          @click="onApply(close)" />
      </div>
    </PopoverPanel>
  </Popover>
</template>

<script setup>
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { createReusableTemplate } from '@vueuse/core'
import cloneDeep from 'lodash-es/cloneDeep'

const [DefineFields, Fields] = createReusableTemplate()

const state = defineModel({ default: () => reactive({}) })
const emit = defineEmits(['onClick', 'onCancel', 'onOpen'])
const props = defineProps({
  color: { type: String, default: undefined },
  class: { type: String, default: undefined },
  stateKey: { type: String, default: undefined },
  width: { type: String, default: 'w-[350px]' },
  tabs: { type: Object, default: undefined }, // { items: [{ label, inputs }], defaultIndex, orientation, ui, onChange }
  inputs: { type: Array, default: () => [] } // a nested array renders its fields side by side
})

const rChipStore = useRChipDataStore()
const chips = computed(() => (props.stateKey ? rChipStore.getData?.[props.stateKey] : undefined))
const chipValue = name => chips.value?.find(c => c.pk === name)?.item

const withValue = field => ({ ...field, value: chipValue(field.name) })
const fields = computed(() => props.inputs.map(i => (Array.isArray(i) ? i.map(withValue) : withValue(i))))
const toRows = list => list.map(i => [i].flat().filter(f => !f.hidden)).filter(row => row.length)

// ---------- draft (state) vs applied (what the table uses) ----------
const applied = shallowRef({})
let baseline = {} // state when the panel opened
let committed = false

const snapshot = () => cloneDeep(toRaw(state.value ?? {}))

function restore(source) {
  const target = state.value
  if (!target) return
  for (const key of new Set([...Object.keys(target), ...Object.keys(source)])) {
    target[key] = cloneDeep(source[key])
  }
}

// the chip store, when used, is the saved copy of the applied filters
function loadChips() {
  if (!chips.value?.length || !state.value) return
  const keys = new Set([...Object.keys(state.value), ...chips.value.map(c => c.pk)])
  keys.delete('undefined')
  for (const key of keys) state.value[key] = chipValue(key)
}

onMounted(() => {
  loadChips()
  applied.value = snapshot()
})

function onPanelOpen() {
  committed = false
  loadChips()
  emit('onOpen', true)
  baseline = snapshot()
}

function onPanelClose() {
  if (!committed) restore(baseline) // discard unapplied edits
  emit('onOpen', false)
}

function onCancel(close) {
  emit('onCancel')
  close()
}

function onApply(close) {
  committed = true
  applied.value = snapshot()
  emit('onClick', close)
  close()
}

// ---------- applied values → request payload (same formats as RFormBuilder) ----------
const flatInputs = computed(() =>
  (props.tabs?.items?.length ? props.tabs.items.flatMap(t => t.inputs) : props.inputs).flat()
)
const metaOf = name => flatInputs.value.find(i => i?.name === name)

function toValue(v, meta) {
  if (v == null || v === '' || v === false || (Array.isArray(v) && !v.length)) return undefined
  if (v instanceof Date) return ocdate(v).format('MM-dd-yyyy')
  if (Array.isArray(v)) return v.map(x => toValue(x, meta))
  if (typeof v === 'object') return v.isDefault ? undefined : v[meta?.pk ?? meta?.name] ?? v // select → pk
  return v
}

function getValues() {
  return Object.fromEntries(
    Object.entries(applied.value)
      .map(([key, v]) => [key, toValue(v, metaOf(key))])
      .filter(([, v]) => v !== undefined)
  )
}

function getChips() {
  return Object.entries(getValues()).flatMap(([key, v]) => {
    const meta = metaOf(key)
    const head = meta?.label || key
    return [v].flat().map(raw => {
      const text = meta?.options?.find?.(o => o.value === raw)?.label
        ?? (meta?.type === 'select' ? applied.value[key]?.EnglishName ?? applied.value[key]?.Name : undefined)
        ?? raw
      return { key, raw, icon: String(head).charAt(0).toUpperCase(), value: `${head}: ${text}` }
    })
  })
}

function removeChip(chip) {
  // RTblChip may hand back only { icon, value }, so fall back to matching by label
  const hit = chip.key !== undefined ? chip : getChips().find(c => c.value === chip.value)
  if (!hit) return
  const meta = metaOf(hit.key)
  const current = applied.value[hit.key]
  applied.value = {
    ...applied.value,
    [hit.key]: Array.isArray(current) ? current.filter(x => toValue(x, meta) !== hit.raw) : undefined
  }
  restore(applied.value)
}

function reset() {
  applied.value = {}
  restore(applied.value)
}

// ---------- public API ----------
const refForm = ref()
const refTabs = ref()
const refInput = ref({})
const setRefInput = (el, name) => (refInput.value[name] = el?.refInput?.().value?.[name])

defineExpose({
  onsubmit: () => refForm.value?.submit(), // only while the panel is open
  refInput: () => refInput.value,
  jumpTo: v => refTabs.value?.jumpTo(v),
  disabledTab: (i, disabled) => refTabs.value?.disabled(i, disabled),
  getValues, getChips, removeChip, reset
})
</script>

<style lang="scss">
.r-btn-filter {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  font-size: 15px;
  color: var(--color-w-b-1);
  background: var(--bg-content);

  &:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
}

.rty-content .r-btn-filter,
.rty-modal .r-btn-filter { background: var(--bg-wrapper); }

// own class name: a generic `.r-popover` collides with other popover styles
.r-filter-panel {
  display: flex;
  flex-direction: column;
  width: max-content; // don't shrink to the width of the trigger button
  min-width: 18rem;
  max-width: calc(100vw - 2rem);
  position: absolute;
  z-index: 100;
  margin-top: 14px;
  border-radius: 12px;
  background: var(--bg-wrapper);
  box-shadow: 6px 6px 20px rgb(0 0 0 / 0.18);
  animation: ani-bottom 0.25s ease-in-out;
}

@keyframes ani-bottom {
  from { transform: translateY(6px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.customer-shadow-dialog-filter { box-shadow: 6px 6px 20px rgb(0 0 0 / 0.1); }
.dark .customer-shadow-dialog-filter { box-shadow: 6px 6px 20px rgb(0 0 0 / 0.3); }

.r-filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4px;
  min-height: 50px;
  padding: 0 15px 0 18px;
}

.r-filter-body { padding: 0 18px 6px; }

.r-filter-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 6px;
  padding: 16px 18px;
}
</style>