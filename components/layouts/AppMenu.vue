<script setup>
const props = defineProps({
  menu: { type: Array, default: () => [] },
  collapsed: { type: Boolean, default: false },
})

const route = useRoute()
const isActive = (href) => route.path.startsWith(href)
</script>

<template>
  <ul class="app-menu">
    <li v-for="item in props.menu" :key="item.id" class="app-menu__item">
      <RTooltip :text="$t(`${item.title}`)" side="right" :prevent="!collapsed">
        <NuxtLink
          :to="localePath(item.href)"
          class="app-menu__link"
          :class="{ 'is-active': isActive(item.href) }"
          :aria-current="isActive(item.href) ? 'page' : undefined"
        >
          <div class="app-menu__icon"><RIcon :name="item.icon" /></div>
          <!-- <div class="app-menu__icon" v-html="item.icon" /> -->
          <span v-if="!collapsed" class="app-menu__label">{{ $t(`${item.title}`) }}</span>
        </NuxtLink>
      </RTooltip>
    </li>
  </ul>
</template>

<style lang="scss" scoped>
.app-menu {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.app-menu__link {
  display: flex;
  align-items: center;
  justify-content: start !important;
  gap: 12px;
  padding: 10px 10px;
  text-decoration: none;
  width: 100%;
  white-space: nowrap;
  transition: background-color 0.18s ease, color 0.18s ease;

  &:hover {
    background: var(--shadow-color);
    color: var(--color-w-b-1);
  }

  &.is-active {
    color: var(--color-primary);
    font-weight: 600;

    .app-menu__icon {
      color: var(--color-primary);
    }
  }
}

.app-menu__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px !important;
  height: 20px !important;
  font-size: 18px;
  flex-shrink: 0;
  font-weight: 900 !important;
}

.app-menu__label {
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-menu__link:hover{
  opacity: 1;
}
</style>
