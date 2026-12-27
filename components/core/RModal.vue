<script setup>
const SIZES = { sm: '24rem', md: '28rem', lg: '32rem', xl: '36rem', full: '100%' }

const isOpen = defineModel({ type: Boolean })

const props = defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  size: { type: String, default: 'md', validator: v => ['sm', 'md', 'lg', 'xl', 'full'].includes(v) },
  maxWidth: { type: String, default: null }, // overrides `size`
  maxHeight: { type: String, default: '90dvh' },
  hideFooter: Boolean,
  preventClose: Boolean,
  closeOnOverlayClick: { type: Boolean, default: true },
  closeOnEsc: { type: Boolean, default: true },
  beforeClose: { type: Function, default: null } // may be async; return false to cancel
})

const emit = defineEmits(['close', 'cancel', 'confirm', 'action'])

const titleId = useId()
let closing = false

async function close() {
  if (props.preventClose || closing) return
  closing = true
  try {
    if (await props.beforeClose?.() === false) return
    isOpen.value = false
    emit('close')
  } finally {
    closing = false
  }
}

function emitAndClose(event, ...args) {
  if (props.preventClose) return
  emit(event, ...args)
  return close()
}

const confirm = () => emitAndClose('confirm')
const cancel = () => emitAndClose('cancel')
const action = payload => emitAndClose('action', payload)

// UModal only requests a close here for overlay clicks: Esc is intercepted below.
const onOverlayClose = () => props.closeOnOverlayClick && close()

function onEsc(event) {
  const handledByChild = event.defaultPrevented
  event.preventDefault()
  event.stopPropagation() // keep Headless UI from treating it as a dismiss
  if (!handledByChild && props.closeOnEsc) close()
}

const modalUi = {
  overlay: { background: 'bg-black/50 dark:bg-black/50' },
  container: 'flex min-h-full items-center justify-center text-center',
  padding: 'p-4',
  margin: '',
  width: 'w-full sm:max-w-[var(--rm-max-w)]',
  background: 'bg-[var(--bg-wrapper)] dark:bg-[var(--bg-wrapper)]',
  shadow: 'shadow-2xl'
}

const cardUi = {
  base: 'flex flex-col max-h-[var(--rm-max-h)] outline-none',
  background: 'bg-transparent dark:bg-transparent',
  // divide: 'divide-y divide-[var(--nokor-w-b-3)] dark:divide-[var(--nokor-w-b-3)]',
  ring: 'ring-0',
  shadow: 'shadow-none',
  header: { base: 'flex items-center justify-between gap-4', padding: 'px-6 py-4 sm:px-6' },
  body: { base: 'flex-1 min-h-0 overflow-y-auto', padding: 'p-6 sm:p-6' },
  footer: { base: 'flex flex-col sm:flex-row sm:justify-end gap-2 sm:gap-3', padding: 'px-6 py-4 sm:px-6' }
}
</script>

<template>
  <UModal
    :model-value="isOpen"
    :ui="modalUi"
    :style="{ '--rm-max-w': maxWidth || SIZES[size], '--rm-max-h': maxHeight }"
    :aria-labelledby="titleId"
    @update:model-value="onOverlayClose"
  >
    <!-- tabindex keeps focus (and Esc) inside the card after clicking non-focusable content -->
    <UCard :ui="cardUi" tabindex="-1" @keydown.esc="onEsc">
      <template #header>
        <h3 :id="titleId" class="text-lg font-semibold">{{ props.title || '' }}</h3>
        <span v-if="props.description">{{  props.description || '' }}</span>
        <UButton
          color="gray"
          variant="ghost"
          icon="i-ri-close-line"
          :ui="{ rounded: 'rounded-full' }"
          :disabled="preventClose"
          aria-label="Close modal"
          @click="close"
        />
      </template>
      <slot />
      <template #footer v-if="$slots.footer && !hideFooter">
        <div class="w-full flex flex-row gap-2 justify-end"><slot name="footer" :close="close" :confirm="confirm" :cancel="cancel" :action="action" /></div>
      </template>
    </UCard>
  </UModal>
</template>