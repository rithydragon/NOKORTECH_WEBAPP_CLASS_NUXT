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
      <NuxtLink  :to="localePath('/')" class="app-sidebar__brand-link">
        <img src="/NOKORTECH-LOGO.png" alt="NOKORTECH" class="app-sidebar__logo" />
        <span v-if="!collapsed" class="app-sidebar__brand-name">NOKORTECH</span>
      </NuxtLink>

      <button type="button" class="btn__toggle__expand" @click="toggleCollapsed" >
        <RTooltip v-if="!collapsed" :text="collapsed ? $t('open_sidebar') : $t('close_sidebar')" side="right">
          <i :class="collapsed ? 'ri-menu-unfold-line' : 'ri-menu-fold-line'" />
        </RTooltip>
      </button>
    </div>

    <!-- Expand button -->
    <div v-if="collapsed" class="cld-section" @click="toggleCollapsed">
      <RTooltip :text="collapsed ? $t('open_sidebar') : $t('close_sidebar')" side="right">
          <i :class="collapsed ? 'ri-menu-unfold-line' : 'ri-menu-fold-line'" />
      </RTooltip>
    </div>

    <div class="deride-bar"></div>

    <nav class="app-sidebar__nav">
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
  --sidebar-w-collapsed: 65px;

  width: var(--sidebar-w-expanded) !important;
  height: 100vh;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: var(--bg-content) !important;
  border: 0 !important;
  transition: width 0.25s ease;
  overflow: hidden;

  &.is-collapsed {
    width: var(--sidebar-w-collapsed) !important;

    .app-sidebar__brand {
      // justify-content: center;
      display: flex;
      align-items: center;
      padding: 16px 16px 10px 16px;
    }

    // .app-sidebar__brand-link {
    //   display: none;
    // }
  }
}

.app-sidebar__brand {
  position: relative;
  // display: flex;
  // align-items: center;
  // justify-content: space-between;
  gap: 8px;
  padding: 16px;
  // border-bottom: 1px solid var(--nokor-w-b-4);
}

.app-sidebar__brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  text-decoration: none;
}

.cld-section {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--sidebar-w-collapsed) !important;
  padding: 5px 16px 5px 16px;
  border: none;
  background: transparent;
  color: var(--color-w-b-1);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.deride-bar{
  border-bottom: 1px solid var(--color-w-b-4);
  border-style: dotted;
}
.app-sidebar__logo {
  width: 30px !important;
  height: 30px !important;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.app-sidebar__brand-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-w-b-1);
  white-space: nowrap;
}

.btn__toggle__expand{
  position: absolute;
  right: 10px;
  bottom: 0;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-w-b-1);
}

.app-sidebar__nav {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.app-sidebar__footer {
  padding: 12px;
  border-top: 1px solid var(--nokor-w-b-4);
}
</style>
