<template>
      <Transition name="fade">
      <div
        v-if="isStarting"
        class="fixed inset-0 z-[9999] grid place-items-center bg-slate-900 text-white"
      >
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-sky-400" />
      </div>
    </Transition>
  <NuxtLoadingIndicator color="gold" />
  <NuxtLayout  :transition="{ name: 'page', mode: 'out-in' }">
    <div :class="{ darkMode }">
      <NuxtPage />
    </div>
  </NuxtLayout>
  <Toast />
  <RConfirm />
  <RLoading :loading="isLoading" :fullscreen="true" />
  <UNotifications :ui="{ wrapper: 'z-[1000]' }" />
  <InternetNetworkStatus />
  <Analytics/> <!-- vercel analytics -->
  
    <!-- ✅ Inject GA script using Nuxt Head -->
  <!-- <Head>
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-ZS76E07PCP"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-ZS76E07PCP');
    </script>
  </Head> -->
</template>

<script setup>
import { ref, watchEffect, nextTick, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Analytics } from '@vercel/analytics/nuxt'
const { locale } = useI18n()
import { useCookie } from '#app'  // Nuxt composable for cookies
import { useTempWeb } from '~/composables/useTempWeb.js'
const isLoading = ref(false)

const darkMode = ref(true) // Default dark mode

const tempWeb = useTempWeb()

const nuxtApp = useNuxtApp()
const isStarting = ref(true)

nuxtApp.hook('app:suspense:resolve', () => {
  isStarting.value = false
})

onMounted(() => {
  setTimeout(() => {
    isStarting.value = false
  }, 1500)
})

onMounted(async () => {
  try {
    const {data,error} = await useHttp('/api/set_cookie', {
      withCredentials: true // 🔑 important for cookies
    })
    if(error.value) throw error.value
    // Manually read non-HttpOnly cookie from document.cookie
    const rawUrl = decodeURIComponent(
      document.cookie
        .split('; ')
        .find(row => row.startsWith('temp_web_server='))
        ?.split('=')[1] || ''
    )
    if (!rawUrl) {
      const rawCookie = document.cookie
        .split('; ')
        .find(row => row.startsWith('temp_web_server='))
        ?.split('=')[1]

      if (rawCookie) {
        tempWeb.value = decodeURIComponent(rawCookie)
      }
    }
  } catch (err) {
    console.error('❌ Failed to fetch temp_web cookie:', err)
  }
})

const tempWeb1 = useCookie('temp_web')
watch(tempWeb1, (newVal) => {
  console.log('temp_web changed:', newVal)
})

// Watch for language change and update the body class
watchEffect(() => {
  nextTick(() => {
    const body = document.body

    // Remove any existing font classes
    body.classList.remove('en-font', 'km-font')

    // Add the appropriate class based on the current language
    if (locale.value === 'km') {
      body.classList.add('km-font')  // Add Khmer font class
    } else {
      body.classList.add('en-font')  // Add English font class
    }
  })
})

</script>

<style scoped>
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-leave-to {
  opacity: 0;
}
</style>
