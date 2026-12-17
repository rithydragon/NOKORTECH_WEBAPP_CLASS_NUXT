<template>
  <div class="app-shell">
    <AppSidebar />

    <div class="app-shell__main">
      <RTHeader />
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
</script>

<style lang="scss" scoped>
.app-shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background: var(--general-bg-color);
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
  background-color: var(--color-background);
}
</style>