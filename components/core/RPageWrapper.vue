
<template>
  <div class="r-wrapper-page" :class="props.class">
    <slot></slot>
  </div>
</template>

<script setup>
const props = defineProps(["class"]);
</script>

<style lang="scss" scoped>
.r-wrapper-page {
  display: flex;
  flex-direction: column;
  padding: 0px 20px 20px 20px;
  border-radius: 12px;
  grid-gap: var(--sp-3, 16px);
  height: calc(100dvh - 70px);

  // Detect RContent inside RWrapperPage
  // &:has(.r-content) { //:has(.r-content) detects a descendant, including nested components.
  //   padding-left: 0;
  //   padding-right: 0;
  // }
}

.r-wrapper-page:has(> .r-content) { //Alternative: If you want to detect only direct children
  padding-left: 0;
  padding-right: 0;
}
</style>