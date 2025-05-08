<template>
  <div class="toast-container">
    <!-- Bottom-right toast stack -->
    <div class="toast-stack">
      <TransitionGroup name="toast" tag="div">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          :class="['toast',`toast--${toast.type == 'success' ? 'success' : 'error'}`]"
        >
          <div class="toast__content"  :class="toast.type === 'success' ? 'bg-success' : 'bg-error'">

            <div class="toast__icon" :class="toast.type === 'success' ? 'success' : 'error'">
              <!-- <i class="toast-icon" :class="iconClass(toast.type == 'success' ? 'success' : 'error')" /> -->
              <i
                :class="[
                  toast.type === 'success' 
                    ? 'ri-wifi-fill' 
                    : 'ri-wifi-off-fill'
                ]"
              />
            </div>

            <div class="toast__message">
              <div class="toast__title">
                {{ toast.title || (toast.type === 'success' ? t('online') : t('offline')) }}
              </div>
              <div v-if="toast.message" class="toast__description">
                {{ toast.message }}
              </div>
            </div>
          </div>
          <div 
            v-if="toast.timeout" 
            class="toast__progress" 
            :style="{ '--duration': `${toast.timeout}ms` }"
          />
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();
const emit = defineEmits(['remove'])

const removeToast = (id:number) => {
  emit('remove', id)
}

// Online status
const isOnline = ref<boolean>(true);

// Toast notifications
// type ToastType = 'success' | 'error'
interface Toast {
  id: number;
  type: 'success' | 'error';
  message: string;
  title?: string
  timeout?: number
  persistent?: boolean; // flag to control auto-removal
}

const toasts = ref<Toast[]>([]);
let toastId = 0;
let offlineToastId: number | null = null;

// const isOnline = ref(true)
const iconClass1 = (type:String) => {
  return {
    success: 'ri-check-line',
    error: 'ri-close-line',
    warning: 'ri-alert-line',
    info: 'ri-information-line'
  }[type]
}

enum ToastType {
  SUCCESS = 'success',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info'
}

const iconClass = (type: ToastType): string => {
  const iconMap: Record<ToastType, string> = {
    [ToastType.SUCCESS]: 'ri-wifi-fill',
    [ToastType.ERROR]: 'ri-wifi-off-fill' ,
    [ToastType.WARNING]: 'ri-alert-line',
    [ToastType.INFO]: 'ri-information-line'
  };

  return iconMap[type];
};

const title = (type: ToastType): string => {
  return type === 'success' ? t('success') : t('error')
}
// Function to add a toast
const addToast = (
  type: 'success' | 'error',
  message: string,
  persistent: boolean = false
) => {
  const id = toastId++;
  toasts.value.push({ id, type, message, persistent });

  // Auto-remove unless persistent
  if (!persistent) {
    setTimeout(() => {
      toasts.value = toasts.value.filter((toast) => toast.id !== id);
    }, 6000);
  }

  return id;
};

const addToast11 = (toast: Omit<Toast, 'id'>): number => { //by DeepSeek
  const id = toastId++
  toasts.value.push({ id, ...toast })
  
  if (!toast.persistent) {
    const timeout = toast.timeout || 6000
    setTimeout(() => removeToast(id), timeout)
  }
  
  return id
}

// Remove toast by ID
const removeToastById = (id: number) => {
  toasts.value = toasts.value.filter((toast) => toast.id !== id);
};

// Function to add a toast
const addToastqqq = (type: 'success' | 'error', message: string) => {
  const id = toastId++;
  toasts.value.push({ id, type, message });
  
  // Automatically remove the toast after 3 seconds
  setTimeout(() => {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  }, 6000);
};

onMounted(() => {
  // Ensure that navigator.onLine is only accessed on the client
  if (process.client) {
    isOnline.value = navigator.onLine;

    if (!isOnline.value) {
      offlineToastId = addToast('error', t('waiting_internet_connection'), true);
    }

    // Listen for online // Online event
    window.addEventListener('online', () => {
      isOnline.value = true;
      if (offlineToastId !== null) {
        removeToastById(offlineToastId);
        offlineToastId = null;
      }
      addToast('success', t('restore_internet_connection'));
    });

    // Offline event
    window.addEventListener('offline', () => {
      isOnline.value = false;
      offlineToastId = addToast('error', t('waiting_internet_connection'), true);
      // addToast('error', t('waiting_internet_connection'));
    });
  }
});
</script>

<style lang="scss" scoped>
@use "sass:map";
/* Toast transitions */
.toast-enter-active,
.toast-leave-active {
  // transition: all 0.5s ease;
  transition: all 300ms cubic-bezier(0.25, 0.1, 0.25, 1);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  // transform: translateX(100%);
  transform: translateX(30px);
}

// Color variables
$colors: (
  "success": (
    "base": #10b981,
    "dark": #059669,
    "light": #d1fae5
  ),
  "error": (
    "base": #ef4444,
    "dark": #c2b4ce,
    "light": #fee2e2
  ),
  "warning": (
    "base": #f59e0b,
    "dark": #d97706,
    "light": #fef3c7
  ),
  "info": (
    "base": #3b82f6,
    "dark": #2563eb,
    "light": #dbeafe
  )
);

// Animation variables
$transition-duration: 300ms;
$transition-easing: cubic-bezier(0.25, 0.1, 0.25, 1);

.toast {
  &-container {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 9999;
  }

  &-stack {
    position: absolute;
    bottom: 1.5rem;
    right: 1.5rem;
    width: auto;
    white-space: nowrap;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  & {
    pointer-events: auto;
    position: relative;
    border-radius: 0.75rem;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    overflow: hidden;
    backdrop-filter: blur(8px);
    background-color: rgba(255, 255, 255, 0.9);
    transition: all $transition-duration $transition-easing;

    //Update
    // white-space: nowrap;
    width: auto;
    // box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: all 0.3s ease;

    &.success {
      border-left: 4px solid #10b981;
    }

    &.error {
      border-left: 4px solid #ef4444;
    }
  
    @each $type, $color-map in $colors {
      &--#{$type} {
        border-left: 4px solid map.get($color-map, "base");
        
        .toast__icon {
          color: map.get($color-map, "base");
        }

        .toast__progress {
          background: linear-gradient(
            to right,
            map.get($color-map, "base"),
            map.get($color-map, "dark")
          )
        }
      }
    }
  }

  &__content {
    display: flex;
    // align-items: flex-start;
    align-items: flex-center;

    padding: 1.5rem;
    gap: 0.75rem;

    gap: 0.75rem;
    border-radius: 0.5rem;
    transition: background-color 0.2s ease;

    /* Background styles by type */
    &.bg-success {
      background:rgba(96, 190, 18, 0.5);
      border-left: 3px solid #10b981;
      // box-shadow: 0 2px 8px rgba(96, 190, 18, 0.1);
    }

    &.bg-error {
      background: rgba(255, 96, 96, 0.8);
      border-left: 3px solid #ef4444;
      // box-shadow: 0 2px 8px rgba(96, 190, 18, 0.1);
    }
  }

  &__icon {
    font-size: 1.25rem;
    margin-top: 0.125rem;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 45px;
    height: 45px;
    border-radius: 50%;
      /* Base styles for both types */
    &.success {
      background: var(--nokor-w-b-3);
      color: #ffffff;
    }
    
    &.error {
      background:var(--nokor-w-b-2);
      color: #ffffff;
    }
    
    /* Center the icon perfectly */
    i {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }
  }

  &__message {
    flex-grow: 1;
  }

  &__title {
    font-weight: 500;
    color: #111827;
    margin-bottom: 0.25rem;
  }

  &__description {
    font-size: 0.875rem;
    color: #4b5563;
    line-height: 1.25;
  }

  &__close {
    color: #9ca3af;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0.25rem;
    margin-top: -0.25rem;
    margin-right: -0.25rem;
    transition: color 150ms ease;

    &:hover {
      color: #6b7280;
    }
  }

  &__progress {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 3px;
    width: 100%;
    transform-origin: left;
    animation: progress var(--duration) linear forwards;
  }
}

// Animations
.toast {
  &-move,
  &-enter-active,
  &-leave-active {
    transition: all $transition-duration $transition-easing;
  }

  &-enter-from,
  &-leave-to {
    opacity: 0;
    transform: translateX(30px);
  }

  &-leave-active {
    position: absolute;
  }
}

@keyframes progress {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

// Dark mode support
.dark {
  .toast {
    background-color: rgba(31, 41, 55, 0.9);
    &__content {
      /* Background styles by type - CORRECTED SYNTAX */
      &.bg-success {
        background: rgba(224, 228, 221, 0.15);
        box-shadow: 0 2px 8px rgba(96, 190, 18, 0.1);
      }

      &.bg-error {
        background: rgba(255, 29, 29, 0.5);
        box-shadow: 0 2px 8px rgba(147, 22, 231, 0.1);
      }
    }
    
    .toast__icon {
      &.success {
        background-color: rgba(16, 185, 129, 0.3);
      }
      &.error {
        background-color: rgba(239, 68, 68, 0.3);
      }
    }
    &__title {
      color: #f9fafb;
    }

    &__description {
      color: #d1d5db;
    }

    &__close {
      color: #6b7280;

      &:hover {
        color: #9ca3af;
      }
    }
  }
}
</style>