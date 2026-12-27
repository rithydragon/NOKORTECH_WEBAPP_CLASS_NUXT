<script setup>
import { useAuthStore } from '~/stores/auth'
const route = useRoute()
const authStore = useAuthStore()
const menuData = useMenuStore()
const user = ref(null)
const collapsed = ref(false)
const { t, te, locales } = useI18n()
function toggleCollapsed() {
  collapsed.value = !collapsed.value
  if (import.meta.client) {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(collapsed.value))
  }
}

onMounted(async () => {
  if (import.meta.client) {
    try {
      const stored = localStorage.getItem('sidebarCollapsed')
      if (stored !== null) collapsed.value = Boolean(JSON.parse(stored))
    } catch {
      // ignore malformed localStorage value
    }
  }

  if (!useUserData().value?.access_token && !useCookie('rty_access_token')) return

  try {
    user.value = await authStore.getUserProfile()
  } catch (error) {
    console.error('Failed to load user profile:', error)
  }
})

const stripLocale = (path) => {
  const segs = String(path || "").split("?")[0].split("/").filter(Boolean)
  if (locales.value.some((l) => (l.code ?? l) === segs[0])) segs.shift()
  return segs
}
const lower = (v) => String(v || "").toLowerCase()
const base = computed(() => (stripLocale(route.path)[0] || "").toLowerCase()) // "file_explorer_management"

watch([base, () => menuData.getData], () => {
  const g = (menuData.getData || []).find((g) => lower(g.title) === base.value);
  if (g && menuData.selected !== g.title) menuData.setSelected(g.title);
}, { immediate: true });
</script>

<template>
  <aside class="app-sidebar" :class="{ 'is-collapsed': collapsed }">
    <div class="app-sidebar__brand">
      <NuxtLink :to="localePath('/')" class="app-sidebar__brand-link">
        <img src="/NOKORTECH-LOGO.png" alt="NOKORTECH" class="app-sidebar__logo" />
        <span v-if="!collapsed" class="app-sidebar__brand-name">NOKORTECH</span>
      </NuxtLink>

      <button
        type="button"
        class="app-sidebar__toggle"
        :aria-label="collapsed ? $t('open_sidebar') : $t('close_sidebar')"
        :title="collapsed ? $t('open_sidebar') : $t('close_sidebar')"
        @click="toggleCollapsed"
      >
        <i :class="collapsed ? 'ri-menu-unfold-line' : 'ri-menu-fold-line'" />
      </button>
    </div>

    <nav class="app-sidebar__nav">
      <NuxtLink
        :to="localePath('/')"
        class="app-sidebar__nav-item"
        :class="{ 'is-active': route.path === '/' }"
        :title="collapsed ? $t('teaching') : undefined"
      >
        <i class="ri-graduation-cap-line" />
        <span v-if="!collapsed">{{ $t('teaching') }}</span>
      </NuxtLink>

      <div class="app-sidebar__divider" />

      <AppMenu :menu="menuData.getData" :collapsed="collapsed" />
    </nav>

    <div class="app-sidebar__footer">
      <AppSidebarUser :user="user" :collapsed="collapsed" />
    </div>
  </aside>
</template>

<style lang="scss">
.app-sidebar {
  --sidebar-w-expanded: 260px;
  --sidebar-w-collapsed: 76px;

  width: var(--sidebar-w-expanded);
  height: 100vh;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: var(--bg-content) !important;
  border: 0 !important;
  transition: width 0.25s ease;
  overflow: hidden;

  &.is-collapsed {
    width: var(--sidebar-w-collapsed);

    .app-sidebar__brand {
      justify-content: center;
      padding: 16px 10px;
    }

    .app-sidebar__brand-link {
      display: none;
    }
  }
}

.app-sidebar__brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 16px;
  border-bottom: 1px solid var(--nokor-w-b-4);
}

.app-sidebar__brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  text-decoration: none;
}

.app-sidebar__logo {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.app-sidebar__brand-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--nokor-w-b-1);
  white-space: nowrap;
}

.app-sidebar__toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--nokor-w-b-3);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background: var(--shadow-color);
    color: var(--nokor-w-b-1);
  }
}

.app-sidebar__nav {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.app-sidebar__nav-item {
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

  i {
    font-size: 18px;
    width: 20px;
    text-align: center;
    flex-shrink: 0;
  }

  &:hover {
    background: var(--shadow-color);
    color: var(--nokor-w-b-1);
  }

  &.is-active {
    background: color-mix(in srgb, var(--color-primary) 12%, transparent);
    color: var(--color-primary);
    font-weight: 600;
  }
}

.app-sidebar__divider {
  height: 1px;
  background: var(--nokor-w-b-4);
  margin: 8px 4px;
}

.app-sidebar__footer {
  padding: 12px;
  border-top: 1px solid var(--nokor-w-b-4);
}
</style>
