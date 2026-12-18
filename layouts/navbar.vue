<template>
  <div class="app-shell">
    <AppSidebar />
    <div class="app-shell__main">
      <AppHeader />
      <div class="app-shell__content">
        <div :key="route.fullPath">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const dataMenu = useMenuStore()

mounted(async () => {
  if (!dataMenu.getData.length) await dataMenu.get()
})

onUnmounted(() => {
  dataMenu.selected = null
})
</script>

<style lang="scss">
.app-shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.app-shell__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.app-shell__content {
  flex: 1;
  overflow-y: auto;
  padding-top: 10px;
  background: var(--c-bg);
}
</style>