<script setup>
import { onMounted } from 'vue'
defineProps({
  collapsed: { type: Boolean, default: false },
})

const route = useRoute()
const menu = useMenu();
const menuList = ref([])
console.log("Menu ===================> ", menu)

const isActive = (href) => route.path.startsWith(href)

onMounted(async () => {
  menuList.value = menu.value
  console.log("Menu List ===========> ", menuList.value)
});

onUnmounted(() => {
  menuList.value = []
})
</script>

<template>
  <ul class="app-menu">
    <li v-for="item in menuList" :key="item.id" class="app-menu__item">
      <NuxtLink
        :to="item.href"
        class="app-menu__link"
        :class="{ 'is-active': isActive(item.href) }"
        :aria-current="isActive(item.href) ? 'page' : undefined"
      >
        <div class="app-menu__icon" v-html="item.icon" />
        <span v-if="!collapsed" class="app-menu__label">{{ $t(`${item.title}`) }}</span>
        <span v-else class="app-menu__tooltip">{{ $t(`${item.title}`) }}</span>
      </NuxtLink>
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
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  color: var(--nokor-w-b-3);
  text-decoration: none;
  font-size: 14px;
  white-space: nowrap;
  transition: background-color 0.18s ease, color 0.18s ease;

  &:hover {
    background: var(--shadow-color);
    color: var(--nokor-w-b-1);
  }

  &.is-active {
    background: color-mix(in srgb, var(--color-primary) 12%, transparent);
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
  width: 20px;
  height: 20px;
  font-size: 18px;
  flex-shrink: 0;
}

.app-menu__label {
  overflow: hidden;
  text-overflow: ellipsis;
}

// Only rendered when collapsed (icon-only rail) — pure CSS hover reveal,
// no JS state needed.
.app-menu__tooltip {
  position: absolute;
  left: calc(100% + 10px);
  top: 50%;
  transform: translateY(-50%);
  padding: 6px 10px;
  border-radius: 6px;
  background: var(--nokor-w-b-1);
  color: var(--nokor-w-b-5);
  font-size: 12.5px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
  z-index: 9999;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
}

.app-menu__link:hover .app-menu__tooltip {
  opacity: 1;
}
</style>
