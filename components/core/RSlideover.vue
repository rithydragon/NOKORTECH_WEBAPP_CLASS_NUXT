<script setup>
import { useScroll } from '@vueuse/core'

defineOptions({ inheritAttrs: false })

const isOpen = defineModel({ type: Boolean })
const isFullscreen = defineModel('fullscreen', { type: Boolean, default: false })

const props = defineProps({
  title: { type: String, default: undefined },
  description: { type: String, default: undefined },
  icon: { type: String, default: undefined },
  closeIcon: { type: String, default: 'ri-close-line' },
  side: { type: String, default: 'right' }, // left | right | top | bottom (always bottom on mobile)
  width: { type: Number, default: 420 }, // px, left/right only
  maxWidth: { type: Number, default: 900 }, // px, left/right only
  transition: { type: Boolean, default: true },
  overlay: { type: Boolean, default: true },
  noClose: Boolean, // blocks overlay + Esc
  preventClose: Boolean, // blocks overlay, Esc and the X button
  dirty: Boolean, // blocks overlay + Esc, X still works
  expandable: Boolean,
  ui: { type: Object, default: () => ({}) } // extra classes: overlay, content, header, body, footer
})

const emit = defineEmits(['closed'])

const screen = useScreenStore()
const side = computed(() => (screen.isMobile ? 'bottom' : props.side))
const canDismiss = computed(() => !props.noClose && !props.preventClose && !props.dirty)

const slideoverUi = computed(() => {
  const full = isFullscreen.value
  const rounded = { top: 'rounded-b-[var(--r-xl)]', bottom: 'rounded-t-[var(--r-xl)]' }[side.value]

  return {
    strategy: 'override', // replace the Nuxt UI classes instead of merging with them
    wrapper: 'fixed inset-0 flex z-[1000]',
    overlay: {
      background: [
        'bg-[color:color-mix(in_srgb,var(--c-bg)_60%,transparent)] [backdrop-filter:var(--glass-blur-sm)]',
        props.ui.overlay
      ].filter(Boolean).join(' ')
    },
    base: [
      'relative flex flex-col overflow-hidden transition-all focus:outline-none',
      side.value === 'top' && 'self-start',
      props.ui.content
    ].filter(Boolean).join(' '),
    width: full ? 'w-full' : 'w-[var(--rs-w)] max-w-[min(var(--rs-max-w),100%)]',
    height: full ? 'h-[100dvh]' : 'h-auto max-h-[92dvh]',
    background: 'bg-[var(--bg-content,var(--bg-surface))] [backdrop-filter:var(--glass-blur)] text-[color:var(--c-text)]',
    rounded: full ? '' : rounded ?? '',
    shadow: '',
    // fade instead of the default slide
    translate: { base: 'opacity-100', left: 'opacity-0', right: 'opacity-0', top: 'opacity-0', bottom: 'opacity-0' },
    transition: { enter: 'ease-out duration-500', leave: 'ease-in duration-300' }
  }
})

const bodyEl = ref(null)
const { isScrolling } = useScroll(bodyEl, { idle: 700 })

const toggleFullscreen = () => (isFullscreen.value = !isFullscreen.value)

function close() {
  if (!props.preventClose) isOpen.value = false
}

// fires for every close path, including a parent v-model change
watch(isOpen, (open, was) => was && !open && emit('closed'))

const btnClass = 'flex size-8 shrink-0 items-center justify-center rounded-full text-base text-[color:var(--c-muted)] transition-colors enabled:hover:bg-[color:color-mix(in_srgb,var(--c-accent)_10%,transparent)] enabled:hover:text-[color:var(--c-accent)] disabled:cursor-not-allowed disabled:opacity-40'
</script>

<template>
  <span v-if="$slots.trigger" class="contents" @click="isOpen = true">
    <slot name="trigger" :open="isOpen" />
  </span>

  <USlideover
    v-bind="$attrs"
    v-model="isOpen"
    :side="side"
    :ui="slideoverUi"
    :transition="transition"
    :overlay="overlay"
    :prevent-close="!canDismiss"
    :style="{ '--rs-w': `${width}px`, '--rs-max-w': `${maxWidth}px` }"
  >
    <header class="w-full shrink-0" :class="ui.header">
      <slot name="header" :close="close" :fullscreen="isFullscreen" :toggle-fullscreen="toggleFullscreen">
        <div v-if="dirty" class="h-[3px] bg-gradient-to-r from-[var(--c-accent)] to-[var(--c-accent-2)]" aria-hidden="true" />

        <div class="flex min-h-16 items-center justify-between gap-[var(--sp-3)] px-[15px] py-2.5">
          <div class="flex min-w-0 flex-col items-start gap-0.5">
            <span v-if="icon" class="shrink-0 text-xl text-[color:var(--c-accent)]">
              <RIcon :name="[icon, 'rs-header__icon']" />
            </span>
            <h3 v-if="title" class="max-w-full truncate text-[0.95rem] font-semibold">{{ title }}</h3>
            <p v-if="description" class="text-[0.78rem] text-[color:var(--sub-color,var(--c-muted))]">{{ description }}</p>
          </div>

          <div class="flex shrink-0 items-center gap-1.5">
            <span
              v-if="dirty"
              class="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[color:color-mix(in_srgb,var(--c-accent)_25%,transparent)] bg-[color:color-mix(in_srgb,var(--c-accent)_10%,transparent)] px-2 py-[3px] text-[0.7rem] font-semibold text-[color:var(--c-accent)]"
              title="You have unsaved changes"
            >
              <i class="ri-edit-circle-line" aria-hidden="true" /> Unsaved
            </span>

            <button
              v-if="expandable"
              type="button"
              :class="btnClass"
              :aria-label="isFullscreen ? 'Exit full screen' : 'Full screen'"
              @click="toggleFullscreen"
            >
              <i :class="isFullscreen ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line'" />
            </button>

            <button type="button" :class="btnClass" :disabled="preventClose" aria-label="Close" @click="close">
              <i :class="closeIcon" />
            </button>
          </div>
        </div>
      </slot>
    </header>

    <div
      ref="bodyEl"
      class="rs-body min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-[15px] py-2"
      :class="[ui.body, { 'is-scrolling': isScrolling }]"
    >
      <slot :close="close" :fullscreen="isFullscreen" />
    </div>

    <footer
      v-if="$slots.footer"
      class="flex min-h-14 shrink-0 items-center justify-end gap-[var(--sp-2)] px-[15px] py-2"
      :class="ui.footer"
    >
      <slot name="footer" :close="close" />
    </footer>
  </USlideover>
</template>

<style lang="scss" scoped>
/* scrollbar thumb shows only while scrolling or hovering */
.rs-body {
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: var(--color-w-b-3) transparent;
}

@supports selector(::-webkit-scrollbar) {
  .rs-body { scrollbar-width: auto; scrollbar-color: auto; }
  .rs-body::-webkit-scrollbar { width: 5px; }
  .rs-body::-webkit-scrollbar-thumb { border-radius: 999px; background: transparent; }
  .rs-body.is-scrolling::-webkit-scrollbar-thumb,
  .rs-body::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--c-text) 35%, transparent); }
}
</style>