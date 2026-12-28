<template>
  <div class="user-profile-wrap">
    <RPopover>
      <template #default="{ open }">
        <div type="button" class="profile-trigger" aria-label="Account menu" :aria-expanded="open">
          <RAvatar :src="user?.ImagePath" size="xs" />
        </div>
      </template>

      <template #panel="{ close }">
        <div class="profile-dropdown">
          <!-- Header / User Info -->
          <div class="profile-header">
            <div class="profile-avatar-box">
              <RAvatar :src="user?.ImagePath" :gender="user?.Gender" size="64" />
              <button
                type="button"
                class="camera-badge"
                aria-label="Change avatar"
                :disabled="uploadingAvatar"
                @click="pickAvatar"
              >
                <i :class="uploadingAvatar ? 'ri-loader-4-line animate-spin' : 'ri-camera-2-line'" />
              </button>
            </div>

            <div class="profile-meta">
              <p class="profile-name">{{ displayName }}</p>
              <p v-if="user?.Email" class="profile-email">{{ user.Email }}</p>
            </div>
          </div>

          <div class="profile-divider" />

          <!-- Menu Items -->
          <nav class="profile-menu">
            <RLink
              v-for="item in menuItems"
              :key="item.name"
              :to="item.link"
              class="profile-menu-item"
              @click="close()"
            >
              <i :class="item.icon" class="profile-menu-icon" />
              <span>{{ item.name }}</span>
            </RLink>
          </nav>

          <div class="profile-divider" />

          <!-- Footer / Logout -->
          <button type="button" class="profile-logout" @click="logout(close)">
            <i class="ri-logout-circle-r-line" />
            <span>{{ $t('logout') }}</span>
          </button>
        </div>
      </template>
    </RPopover>

    <!-- outside the popover, so it survives the panel closing while the file dialog is open -->
    <input ref="avatarInput" type="file" accept="image/*" class="hidden" @change="onAvatarSelected" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const toast = useToast()

const user = ref(null)
const avatarInput = ref(null)
const uploadingAvatar = ref(false)

const menuItems = [
  { name: 'Profile', link: '/users/profile', icon: 'ri-user-2-line' },
  { name: 'Settings', link: '#', icon: 'ri-settings-3-line' }
]

const displayName = computed(() =>
  tBy({ en: user.value?.NameEnglish, km: user.value?.Name }) || user.value?.Username || 'User'
)

async function loadProfile() {
  try {
    user.value = await authStore.getUserProfile()
  } catch (error) {
    console.error('Error loading user profile:', error)
  }
}

onMounted(loadProfile)

const pickAvatar = () => {
  if (!uploadingAvatar.value) avatarInput.value?.click()
}

async function onAvatarSelected({ target }) {
  const file = target.files?.[0]
  target.value = '' // allow picking the same file again
  if (!file) return

  const formData = new FormData()
  formData.append('Image', file, file.name || 'avatar.png')

  uploadingAvatar.value = true
  try {
    const { data, error } = await useHttp('/api/user/upload_avatar', {
      method: 'POST',
      data: formData,
      headers: { 'Content-Type': undefined }
    })
    if (error.value) throw error.value

    const path = data.value?.ImagePath ?? data.value?.data?.imagepath ?? data.value?.imagepath
    if (path && user.value) user.value = { ...user.value, ImagePath: path }
    else await loadProfile()

    toast.add({ color: 'green', title: 'Avatar updated' })
  } catch (error) {
    console.error('Avatar upload failed:', error)
    toast.add({ color: 'red', title: 'Avatar upload failed', description: error?.message })
  } finally {
    uploadingAvatar.value = false
  }
}

async function logout(close) {
  close()
  user.value = null
  if (typeof clearUserData === 'function') clearUserData()
  await router.push('/auths/login')
}
</script>

<style lang="scss">
.user-profile-wrap {
  display: inline-flex;
  flex-shrink: 0; // keeps the navbar from squeezing the avatar
  align-items: center;

  --r-popover-bg: var(--nokor-w-b-5);
  --r-popover-border: var(--color-border);
  --r-popover-radius: 16px;
}

.profile-trigger {
  display: flex;
  flex-shrink: 0;
  border-radius: 9999px;
}

.profile-dropdown {
  width: 270px;
  padding: 14px;
  color: var(--general-text-color);
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 6px 4px 10px;
  text-align: center;
}

.profile-avatar-box {
  position: relative;
  display: inline-flex;
}

.camera-badge {
  position: absolute;
  right: -2px;
  bottom: -2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  font-size: 13px;
  color: var(--primary-color);
  background: var(--bg-wrapper);
  border: 1px solid var(--color-border);
  border-radius: 9999px;
  box-shadow: 0 2px 6px rgb(0 0 0 / 0.12);
}

.profile-meta {
  width: 100%;
  min-width: 0;
}

.profile-name,
.profile-email {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-name {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--color-text);
}

.profile-email {
  margin-top: 2px;
  font-size: 0.8rem;
  color: var(--nokor-w-b-3);
}

.profile-divider {
  height: 1px;
  margin: 6px 0;
  background: var(--color-border);
}

.profile-menu {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 2px 0;
}

.profile-menu-item,
.profile-logout {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 10px;
  font-size: 0.9rem;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.profile-menu-item {
  font-weight: 500;
  color: var(--general-text-color);

  .profile-menu-icon {
    font-size: 1.05rem;
    color: var(--nokor-w-b-3);
    transition: color 0.18s ease;
  }

  &:hover {
    color: var(--primary-color);
    background-color: var(--bg-content);

    .profile-menu-icon {
      color: var(--primary-color);
    }
  }
}

.profile-logout {
  width: 100%;
  font-weight: 600;
  color: var(--color-danger);

  &:hover {
    background-color: color-mix(in srgb, var(--color-danger) 10%, transparent);
  }
}
</style>