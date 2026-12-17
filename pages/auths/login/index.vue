<template>
  <RTYHead :title="$t('login')" description="Welcome to our website" :keywords="['website', 'nuxt']" />
  <div class="login-container">
    <div class="login-box">
      <div class="login-toolbar">
        <LanguageSwitcher />
        <DarkModeToggle />
      </div>

      <div class="login-header">
        <div class="login-logo">
          <img src="/NOKORTECH-LOGO.png" alt="NokorTech" class="w-11 h-11 object-contain" />
        </div>
        <h2 class="login-title">{{ $t('login') }}</h2>
        <p class="login-subtitle">NokorTech LMS</p>
      </div>

      <p v-if="errorMessage" class="login-alert" role="alert">
        <i class="ri-error-warning-line" />
        <span>{{ errorMessage }}</span>
      </p>

      <form @submit.prevent="handleLogin" class="login-form" novalidate>
        <!-- Username Input -->
        <div class="field-group">
          <div class="input-group">
            <input
              v-model="username"
              type="text"
              autocomplete="username"
              :placeholder="$t('username')"
              class="login-input"
              :class="{ 'is-invalid': !isUsernameValid && usernameTouched }"
              :disabled="isLoading"
              aria-describedby="username-error"
              @input="validateUsername"
              @blur="validateUsername"
            />
            <span class="input-icon"><i class="ri-user-line" /></span>
          </div>
          <p v-if="!isUsernameValid && usernameTouched" id="username-error" class="error-message">
            {{ $t('username_required') }}
          </p>
        </div>

        <!-- Password Input -->
        <div class="field-group">
          <div class="input-group">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              :placeholder="$t('password')"
              class="login-input"
              :class="{ 'is-invalid': !isPasswordValid && passwordTouched }"
              :disabled="isLoading"
              aria-describedby="password-error"
              @input="validatePassword"
              @blur="validatePassword"
            />
            <button
              type="button"
              class="input-icon input-icon--btn"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :disabled="isLoading"
              @click="showPassword = !showPassword"
            >
              <i :class="showPassword ? 'ri-eye-line' : 'ri-eye-off-line'" />
            </button>
          </div>
          <p v-if="!isPasswordValid && passwordTouched" id="password-error" class="error-message">
            {{ $t('password_required') }}
          </p>
        </div>

        <!-- Remember Me -->
        <label class="remember-row">
          <input v-model="remember" type="checkbox" :disabled="isLoading" class="remember-checkbox" />
          <span>{{ $te('remember_me') ? $t('remember_me') : 'Remember me' }}</span>
        </label>

        <button type="submit" class="login-button" :disabled="isLoading">
          <span v-if="!isLoading">{{ $t('login') }}</span>
          <span v-else class="loading-spinner">
            <i class="ri-loader-2-line animate-spin" />
            <span>{{ $t('loading_') }}</span>
          </span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from '~/stores/auth.js'
import { useRouter, useRoute } from 'vue-router'

definePageMeta({
  public: true,
  permission: false,
  pageTitle: 'login',

  middleware: [
    function alreadyAuthed(to) {
      const auth = useAuthStore()

      if (auth.token && !auth.isTokenExpired) {
        const raw = [to.query.next].flat()[0]

        const path =
          typeof raw === 'string'
            ? raw.split(/[?#]/)[0].replace(/^\/(?:en|km|zh)(?=\/|$)/, '') || '/'
            : ''

        const blocked = /^\/(?:login|register|switchdatabase)(?:\/|$)/

        const ok =
          typeof raw === 'string' &&
          /^\/(?![/\\])/.test(raw) &&
          !raw.includes('\\') &&
          !blocked.test(path)

        if (ok) {
          return navigateTo(raw, { replace: true })
        }

        return navigateTo('/', { replace: true })
      }

      return
    }
  ]
})

const { t } = useI18n()
const toast = useToast()
const router = useRouter()
const route = useRoute()

const showPassword = ref(false)
const username = ref('')
const password = ref('')
const remember = ref(false)
const errorMessage = ref('')
const isLoading = ref(false)
const usernameTouched = ref(false)
const passwordTouched = ref(false)

const validateUsername = () => {
  usernameTouched.value = true
}

const validatePassword = () => {
  passwordTouched.value = true
}

const isUsernameValid = computed(() => username.value.trim() !== '')
const isPasswordValid = computed(() => password.value.trim() !== '')
const isFormValid = computed(() => isUsernameValid.value && isPasswordValid.value)

function resolveRedirectPath() {
  const raw = [route.query.next].flat()[0]
  if (typeof raw !== 'string') return '/'
  const decoded = decodeURIComponent(raw)
  if (!/^\/(?![/\\])/.test(decoded) || decoded.includes('\\')) return '/'
  const stripped = decoded.split(/[?#]/)[0].replace(/^\/(?:en|km|zh)(?=\/|$)/, '') || '/'
  if (/^\/(?:auths\/)?(?:login|register|switchdatabase)(?:\/|$)/.test(stripped)) return '/'
  return decoded
}

const handleLogin = async () => {
  usernameTouched.value = true
  passwordTouched.value = true

  if (!isFormValid.value) {
    toast.add({ color: 'red', title: t('fill_all_fields') })
    return
  }

  errorMessage.value = ''
  isLoading.value = true

  try {
    const { data, error } = await useAuth({
      username: username.value.trim(),
      password: password.value,
      remember: remember.value,
    })

    if (error.value) throw error.value

    if (isNotEmpty(data.value)) {
      toast.add({ color: 'green', title: t('login_successful') })
      await router.push(resolveRedirectPath())
    }
  } catch (error) {
    const msg = error?.Message || error?.message || t('login_failed')
    errorMessage.value = msg
    toast.add({ color: 'red', title: msg })
  } finally {
    isLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 24px;
  background-color: var(--bg-content);
  transition: background 0.3s ease, color 0.3s ease;
}

.login-box {
  position: relative;
  background:  var(--bg-wrapper);
  color: var(--color-text);
  padding: 24px 32px 34px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 20px 50px rgba(2, 6, 23, 0.12);
  width: 100%;
  max-width: 410px;
}

.login-toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.login-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}

.login-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  border: 0 !important;
}

.login-title {
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 4px 0 0;
}

.login-subtitle {
  margin: 0;
  font-size: 0.85rem;
}

.login-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  margin-bottom: 16px;
  border-radius: 8px;
  background: rgba(255, 77, 77, 0.12);
  border: 1px solid rgba(255, 77, 77, 0.35);
  color: #ff4d4d;
  font-size: 0.875rem;
  text-align: left;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
}

.input-group {
  position: relative;
}

.login-input {
  width: 100%;
  padding: 8px 42px 8px 14px;
  border: 1.5px solid var(--nokor-w-b-3);
  border-radius: 11px;
  font-size: 0.95rem;
  background: var(--bg-wrapper);
  color: var(--color-text);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus {
    background: var(--bg-content);
    border-color: #6366f1;
    box-shadow: none !important;
    outline: none;
  }

  &.is-invalid {
    border-color: #ef4444;
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
}

.input-icon {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.15rem;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  transition: color 0.2s ease;

  &--btn {
    pointer-events: auto;
    background: transparent;
    border: none;
    padding: 0;
    cursor: pointer;

    &:hover:not(:disabled) {
      color: #6366f1;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}

.remember-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: #64748b;
  cursor: pointer;
  user-select: none;
}

.remember-checkbox {
  width: 16px;
  height: 16px;
  accent-color: #6366f1;
  cursor: pointer;
}

.login-button {
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #ffffff;
  background: linear-gradient(135deg, #6366f1, #2563eb);
  box-shadow: 0 8px 20px rgba(79, 70, 229, 0.3);
  cursor: pointer;
  transition: opacity 0.2s ease, transform 0.1s ease, box-shadow 0.2s ease;

  &:hover:not(:disabled) {
    opacity: 0.94;
    box-shadow: 0 10px 24px rgba(79, 70, 229, 0.38);
  }

  &:active:not(:disabled) {
    transform: scale(0.99);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
}

.loading-spinner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.error-message {
  color: #ff4d4d;
  font-size: 0.82rem;
  margin: 0;
}
</style>
