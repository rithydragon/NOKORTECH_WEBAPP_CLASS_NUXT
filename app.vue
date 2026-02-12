<template>
  <NuxtLoadingIndicator color="gold" />
  <NuxtLayout  :transition="{ name: 'page', mode: 'out-in' }">
    <div :class="{ darkMode }">
      <NuxtPage />
    </div>
  </NuxtLayout>
  <Toast />
  <RTYConfirm />
  <GlobalLoader ref="loader" />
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
import axios from 'axios'

const darkMode = ref(true) // Default dark mode

const tempWeb = useTempWeb()

onMounted(async () => {
  const baseURL = process.env.NODE_ENV === 'production' ? 'https://nokortech-teacher-class-nodejs.onrender.com' : 'http://localhost:65532'
  try {
    const res = await axios.get(baseURL+'/api/set_cookie', {
      withCredentials: true // 🔑 important for cookies
    })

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
        console.log('✅ Loaded temp_web_server from cookie:', tempWeb.value)
      }
    }
    console.log("Raw url from backend with cookie ---------", rawUrl)

    // const cookie = document.cookie
    //   .split('; ')
    //   .find(row => row.startsWith('temp_web_server='))
    //   ?.split('=')[1]
    // console.log("Cookie-------------->", cookie)
    // if (cookie) {
    //   tempWeb.value = decodeURIComponent(cookie)
    //   console.log('✅ temp_web loaded ------------:', tempWeb.value)
    // }
  } catch (err) {
    console.error('❌ Failed to fetch temp_web cookie:', err)
  }
})

const tempWeb1 = useCookie('temp_web')

watch(tempWeb1, (newVal) => {
  console.log('temp_web changed:', newVal)
})

const isLoading = ref(false)

// Watch for language change and trigger loading and page reload
// watch(locale, (newLocale, oldLocale) => {
//   if (newLocale !== oldLocale) {
//     isLoading.value = true
//     // Simulate loading time for demonstration
//     setTimeout(() => {
//       // Reload the page
//       window.location.reload()
//     }, 1000) // Adjust the time as per your needs
//     isLoading.value = false
//   }
// })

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

<style scoped></style>
