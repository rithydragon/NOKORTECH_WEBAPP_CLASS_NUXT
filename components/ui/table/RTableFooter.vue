<template>
  <div v-if="options?.info || options?.paging" class="pg">
    <!-- left: record count + caller slots -->
    <div class="pg__left">
      <slot name="footerLeft" />
      <div v-if="options?.info" class="pg__info">
        <span>{{ $t('total_record') }}</span>
        <strong class="pg__info-count">: <AnimatedValue :value="total" :num-font-size="12" :loading="loading" /></strong>
      </div>
      <div class="pg__other">
        <slot name="footerCenter" />
      </div>
    </div>

    <!-- right: rows per page + pager -->
    <div v-if="options?.paging" ref="paginationTBL" class="pg__right">
      <RSelectRecord v-model="selected" mode="nuxtui" :total="total" :loading="loading" @select="n => emit('selectRecords', n)" />
      <nav :aria-label="$t('pagination')">
        <UPagination
          :model-value="current"
          :total="total"
          :page-count="perPage"
          :max="isMobile ? 5 : 7"
          :disabled="loading"
          :active-button="activeButton"
          :inactive-button="inactiveButton"
          :ui="paginationUi"
          @update:model-value="go"
        >
          <template v-for="nav in navButtons" :key="nav.name" #[nav.name]>
            <RTooltip :text="$t(nav.label)">
              <UButton
                class="pg__btn pg__btn--nav"
                color="white"
                :icon="nav.icon"
                :aria-label="$t(nav.label)"
                :disabled="loading || nav.disabled"
                @click="go(nav.target)"
              />
            </RTooltip>
          </template>
        </UPagination>
      </nav>
    </div>
  </div>
</template>

<script setup>
import { useScroll, useMediaQuery } from '@vueuse/core'

const props = defineProps({
  pageCount: { type: [Number, String], default: 10 },
  total: { type: [Number, String], default: 0 },
  options: { type: Object, default: () => ({}) },
  totalPages: { type: [Number, String], default: null }, // kept so existing callers don't warn
  loading: { type: Boolean, default: false }
})
const emit = defineEmits(['changePagination', 'selectRecords'])
const page = defineModel('page')
const selected = defineModel('selected')

const paginationTBL = ref()
useScroll(paginationTBL, { behavior: 'smooth' })
useOnScroll(paginationTBL)

const isMobile = useMediaQuery('(max-width: 767px)')

const total = computed(() => Math.max(0, Number(props.total) || 0))
// the select is the source of truth once the user has picked a value
const perPage = computed(() => Number(selected.value) || Number(props.pageCount) || 10)
const lastPage = computed(() => Math.max(1, Math.ceil(total.value / perPage.value)))
const current = computed(() => Math.min(Math.max(Number(page.value) || 1, 1), lastPage.value))

function go(n) {
  const target = Math.min(Math.max(Number(n) || 1, 1), lastPage.value)
  if (target !== Number(page.value)) page.value = target
}

watch(page, n => {
  if (isNotEmpty(n)) emit('changePagination', n)
})

// rows were removed or filtered and the current page no longer exists
watch(lastPage, last => {
  if (!props.loading && total.value > 0 && Number(page.value) > last) page.value = last
})

const navButtons = computed(() => {
  const atStart = current.value <= 1
  const atEnd = current.value >= lastPage.value
  return [
    { name: 'first', label: 'first_page', icon: 'i-heroicons-chevron-double-left-20-solid', target: 1, disabled: atStart },
    { name: 'prev', label: 'previous_page', icon: 'i-heroicons-chevron-left-20-solid', target: current.value - 1, disabled: atStart },
    { name: 'next', label: 'next_page', icon: 'i-heroicons-chevron-right-20-solid', target: current.value + 1, disabled: atEnd },
    { name: 'last', label: 'last_page', icon: 'i-heroicons-chevron-double-right-20-solid', target: lastPage.value, disabled: atEnd }
  ]
})

const activeButton = { color: 'white', class: 'pg__btn is-active', 'aria-current': 'page' }
const inactiveButton = { color: 'white', class: 'pg__btn' }
// override: drop the joined-button defaults (-space-x-px, rounded ends)
const paginationUi = { strategy: 'override', wrapper: 'pg__list', rounded: '' }
</script>

<style lang="scss">
$pg-size: 30px;
$pg-radius: 10px;
$pg-accent: var(--color-primary, var(--c-accent, #ff8c42));
$pg-border: var(--c-border, rgba(255, 140, 66, 0.16));
$pg-surface: var(--color-primary, var(--bg-surface, #fff));
$pg-text: var(--c-text, #1a1510);
$pg-hover: var(--color-primary-hover, rgba(133, 129, 127, 0.2));

.pg {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  width: 100%;
  padding: 14px 0;

  &__left { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-width: 0; }
  &__other { display: contents; }
  &__info-count { font-weight: 700; color: $pg-text; font-variant-numeric: tabular-nums; }
  &__right { display: flex; align-items: center; gap: 8px; min-width: 0; }
  &__list { display: flex; align-items: center; gap: 6px; }

  // specific enough to beat Nuxt UI's Tailwind 3 utilities (including dark:) without !important
  button.pg__btn.pg__btn {
    justify-content: center;
    min-width: $pg-size;
    height: $pg-size;
    padding: 0 8px;
    border: 1px solid $pg-border;
    border-radius: $pg-radius;
    background: $pg-surface;
    color: $pg-text;
    box-shadow: none;
    font-size: 11px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    transition: background 0.15s, color 0.15s, transform 0.15s;

    &:focus-visible { outline: 2px solid $pg-accent; outline-offset: 2px; }
    &:hover:not(:disabled):not(.is-active) { background: $pg-hover; }
    &:active:not(:disabled) { transform: scale(0.96); }
    &:disabled { opacity: 0.45; cursor: not-allowed; }

    &.is-active {
      border-color: transparent;
      background: var(--c-active);
      cursor: default;
      opacity: 1;
    }

    // ellipsis (UPagination marks it pointer-events-none)
    &.pointer-events-none { opacity: 1; }
  }

  [dir='rtl'] & .pg__btn--nav > :first-child { transform: scaleX(-1); }

  @media (max-width: 767px) {
    flex-direction: column;
    align-items: stretch;
    &__left,
    &__right { justify-content: space-between; }
    &__list { gap: 4px; }
  }

  @media (prefers-reduced-motion: reduce) {
    button.pg__btn.pg__btn { transition: none; }
  }
}

// modals and content panels use a different surface
.r-content .pg,
.r-modal .pg {
  button.pg__btn.pg__btn:not(.is-active) { background: var(--bg-wrapper, #{$pg-surface}); }
}
</style>