<script setup>
defineProps({
  user: { type: Object, default: null },
  collapsed: { type: Boolean, default: false },
})
</script>

<template>
  <div v-if="user?.Username" class="sidebar-user" :class="{ 'is-collapsed': collapsed }">
    <RTYAvatar :src="user.ImagePath" :active="user.IsActive" :gender="user.Gender" size="38" />

    <div v-if="!collapsed" class="sidebar-user__meta">
      <p class="sidebar-user__name">{{ tBy({ en: user.NameEnglish, km: user.Name }) }}</p>
      <p class="sidebar-user__handle">@{{ user.Username }}</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.sidebar-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 12px;
  background: var(--shadow-color);

  &.is-collapsed {
    justify-content: center;
    padding: 8px;
  }
}

.sidebar-user__meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.sidebar-user__name {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--nokor-w-b-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-user__handle {
  margin: 0;
  font-size: 12px;
  color: var(--nokor-w-b-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
