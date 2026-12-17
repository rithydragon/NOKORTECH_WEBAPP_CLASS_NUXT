<template>
  <div ref="dropdown" class="user-profile-wrap">
    <button
      type="button"
      class="avatar-trigger"
      aria-haspopup="menu"
      :aria-expanded="dropdownOpen"
      @click="toggleDropdown"
    >
      <RTYAvatar
        :src="user?.ImagePath"
        :gender="user?.Gender"
        :active="user?.IsActive"
        size="32"
      />
    </button>

    <Transition name="profile-pop">
      <div v-if="dropdownOpen" class="profile-dropdown" role="menu">
        <!-- Header / User Info -->
        <div class="profile-header">
          <div class="profile-avatar-box">
            <RTYAvatar :src="user?.ImagePath" :gender="user?.Gender" size="64" />
            <button
              type="button"
              class="camera-badge"
              aria-label="Change avatar"
              :disabled="uploadingAvatar"
              @click="pickAvatar"
            >
              <i :class="uploadingAvatar ? 'ri-loader-4-line animate-spin' : 'ri-camera-2-line'" />
            </button>
            <input
              ref="avatarInput"
              type="file"
              accept="image/*"
              class="hidden"
              @change="onAvatarSelected"
            />
          </div>

          <div class="profile-meta">
            <p class="profile-name">
              {{ tBy({ en: user?.NameEnglish, km: user?.Name }) || user?.Username || 'User' }}
            </p>
            <p v-if="user?.Email" class="profile-email">{{ user.Email }}</p>
          </div>
        </div>

        <div class="profile-divider" />

        <!-- Menu Items -->
        <nav class="profile-menu">
          <NuxtLink
            v-for="item in menuItems"
            :key="item.name"
            :to="item.link"
            class="profile-menu-item"
            role="menuitem"
            @click="closeDropdown"
          >
            <i :class="item.icon" class="profile-menu-icon" />
            <span>{{ item.name }}</span>
          </NuxtLink>
        </nav>

        <div class="profile-divider" />

        <!-- Footer / Logout -->
        <button
          type="button"
          class="profile-logout"
          role="menuitem"
          @click="logoutAction"
        >
          <i class="ri-logout-circle-r-line" />
          <span>{{ $t("logout") }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "~/stores/auth";

const authStore = useAuthStore();
const router = useRouter();
const dropdownOpen = ref(false);
const dropdown = ref(null);
const avatarInput = ref(null);
const uploadingAvatar = ref(false);
const user = ref(null);

const menuItems = [
  { name: "Profile", link: "/users/profile", icon: "ri-user-2-line" },
  { name: "Settings", link: "#", icon: "ri-settings-3-line" },
];

onMounted(async () => {
  try {
    user.value = await authStore.getUserProfile();
  } catch (error) {
    console.log("Error loading user profile in component:", error);
  }
});

const handleClickOutside = (event) => {
  if (dropdown.value && !dropdown.value.contains(event.target)) {
    closeDropdown();
  }
};

const closeDropdown = () => {
  dropdownOpen.value = false;
  document.removeEventListener("click", handleClickOutside);
};

const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value;
  if (dropdownOpen.value) {
    document.addEventListener("click", handleClickOutside);
  } else {
    document.removeEventListener("click", handleClickOutside);
  }
};

const pickAvatar = () => {
  if (uploadingAvatar.value) return;
  avatarInput.value?.click();
};

const onAvatarSelected = async (event) => {
  const input = event.target;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;

  const toast = useToast();
  const formData = new FormData();
  formData.append("Image", file, file.name || "avatar.png");

  uploadingAvatar.value = true;
  try {
    const { data, error } = await useHttp("/api/user/upload_avatar", {
      method: "POST",
      data: formData,
      headers: { "Content-Type": undefined },
    });

    if (error.value) {
      toast.add({ color: "red", title: error.value });
      return;
    }

    const updatedPath = data.value?.ImagePath ?? data.value?.data?.imagepath ?? data.value?.imagepath;
    if (updatedPath && user.value) {
      user.value = { ...user.value, ImagePath: updatedPath };
    } else {
      user.value = await authStore.getUserProfile();
    }
    toast.add({ color: "green", title: "Avatar updated" });
  } finally {
    uploadingAvatar.value = false;
  }
};

const logoutAction = async () => {
  closeDropdown();
  user.value = null;
  if (typeof clearUserData === "function") {
    clearUserData();
  }
  await router.push("/auths/login");
};

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<style lang="scss" scoped>
.user-profile-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.avatar-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  border-radius: 9999px;
  border: 1.5px solid var(--color-border);
  background: var(--bg-wrapper);
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.15s ease;

  &:hover {
    border-color: var(--primary-color);
    transform: scale(1.03);
  }
}

.profile-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 270px;
  padding: 14px;
  border-radius: 16px;
  background-color: var(--nokor-w-b-5);
  color: var(--general-text-color);
  border: 1px solid var(--color-border);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.14);
  z-index: 50;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  padding: 6px 4px 10px;
}

.profile-avatar-box {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.camera-badge {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-wrapper);
  color: var(--primary-color);
  border: 1px solid var(--color-border);
  font-size: 13px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.profile-meta {
  min-width: 0;
  width: 100%;
}

.profile-name {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.profile-email {
  margin: 2px 0 0;
  font-size: 0.8rem;
  color: var(--nokor-w-b-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.profile-divider {
  height: 1px;
  background: var(--color-border);
  margin: 6px 0;
}

.profile-menu {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 2px 0;
}

.profile-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--general-text-color);
  text-decoration: none;
  transition: background-color 0.18s ease, color 0.18s ease;

  &:hover {
    background-color: var(--bg-content);
    color: var(--primary-color);
  }
}

.profile-menu-icon {
  font-size: 1.05rem;
  color: var(--nokor-w-b-3);
  transition: color 0.18s ease;
}

.profile-menu-item:hover .profile-menu-icon {
  color: var(--primary-color);
}

.profile-logout {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--color-danger);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.18s ease;

  &:hover {
    background-color: color-mix(in srgb, var(--color-danger) 10%, transparent);
  }
}

.profile-pop-enter-active,
.profile-pop-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.profile-pop-enter-from,
.profile-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
