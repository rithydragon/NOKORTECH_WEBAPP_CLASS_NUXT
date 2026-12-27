<script setup>
defineProps({
  title: { type: String, default: undefined },
  description: { type: String, default: undefined },
  icon: { type: String, default: undefined },
  loading: Boolean,
  hoverable: Boolean,
  flush: Boolean // no body padding, for tables and lists
})

// only class hooks here: the look lives in <style>
const cardUi = {
  header: { base: 'r-card__header' },
  body: { base: 'r-card__body' },
  footer: { base: 'r-card__footer' }
}
</script>

<template>
  <UCard
    class="r-card"
    :class="{ 'r-card--hoverable': hoverable, 'r-card--flush': flush }"
    :ui="cardUi"
    :aria-busy="loading || undefined"
  >
    <template v-if="title || description || icon || $slots.header || $slots.actions" #header>
      <slot name="header">
        <div class="r-card__heading">
          <UIcon v-if="icon" :name="icon" class="r-card__icon" />
          <div class="r-card__titles">
            <h3 v-if="title" class="r-card__title">{{ title }}</h3>
            <p v-if="description" class="r-card__desc">{{ description }}</p>
          </div>
          <div v-if="$slots.actions" class="r-card__actions">
            <slot name="actions" />
          </div>
        </div>
      </slot>
    </template>

    <div v-if="loading" class="r-card__loading">
      <USkeleton class="h-4 w-3/4" />
      <USkeleton class="h-4 w-full" />
      <USkeleton class="h-4 w-1/2" />
    </div>
    <slot v-else />

    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </UCard>
</template>

<style lang="scss">
// not scoped: everything is namespaced under .r-card
.r-card {
  border-radius: 0.75rem;
  color: var(--c-text);
  box-shadow: 0 0 0 1px var(--nokor-w-b-3), 0 1px 2px rgb(0 0 0 / 0.05);

  > * + * {
    border-color: var(--nokor-w-b-3);
  }

  &.r-card--hoverable {
    transition: box-shadow 150ms ease;

    &:hover {
      box-shadow: 0 0 0 1px var(--c-accent), 0 10px 15px -3px rgb(0 0 0 / 0.1);
    }
  }

  > .r-card__header,
  > .r-card__footer {
    padding: 0.875rem 1.25rem;
    background-color: var(--bg-wrapper);
  }

  > .r-card__body {
    padding: 1.25rem;
    background-color: var(--bg-wrapper);
  }

  &.r-card--flush > .r-card__body {
    padding: 0;
  }

  > .r-card__footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  .r-card__heading {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .r-card__icon {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
    color: var(--c-accent);
  }

  .r-card__titles {
    flex: 1;
    min-width: 0;
  }

  .r-card__title {
    font-size: 1rem;
    font-weight: 600;
  }

  .r-card__desc {
    font-size: 0.8125rem;
    color: var(--c-muted);
  }

  .r-card__actions {
    display: flex;
    flex-shrink: 0;
    gap: 0.5rem;
  }

  .r-card__loading {
    display: grid;
    gap: 0.75rem;
  }
}
</style>