<template>
  <div class="flex flex-col min-h-screen bg-gray-900 text-center px-4">
    <!-- Error Content -->
    <div class="flex flex-col items-center justify-center flex-1">
      <h1 class="text-6xl font-bold text-white">{{  error?.statusCode || getMessage?.code  }}</h1>
      <h2 class="text-2xl font-semibold text-gray-200 mt-2">{{ getMessage?.message.toUpperCase() }}</h2>
      <div class="w-16 h-0.5 bg-gray-600 mx-auto my-4"></div>

      <!-- <h1 class="text-4xl font-bold text-red-600">Error {{ error?.statusCode }}</h1> -->
      <p class="text-gray-500 mt-2">{{ error?.message || error?.statusMessage.toUpperCase() }}</p>

      <p v-if="getMessage?.description" class="text-gray-400 max-w-md mx-auto mt-4" v-html="getMessage?.description"></p>

      <NuxtLink
        to="/"
        class="inline-block mt-6 px-6 py-2 border border-red-500 text-red-500 rounded-full hover:bg-red-500 hover:text-white transition"
      >
        Take me home
      </NuxtLink>
    </div>

    <!-- Version -->
    <Version :v="version" link="#" class="text-gray-400/70 text-[12px mb-4 text-center"/>
  </div>
</template>
<script setup>
// JavaScript only (no lang="ts")

import { computed } from 'vue'
import { useHead, useRuntimeConfig, clearError } from '#imports'
import { useRoute } from 'vue-router'
import versionPkg from './package.json' // default import for JS
const version = versionPkg.version

const route = useRoute()

const props = defineProps({ error: Object })
const error = computed(() => props.error || { statusCode: 500, message: 'Something went wrong', path: route.fullPath })

const getMessage = computed(() => {
  const status = error.value?.statusCode ?? 0
  switch (status) {
    case 400:
      return {
        code: 400,
        message: 'Bad Request',
        description: 'The request is invalid or cannot be processed. Your request seems incorrect. Please check and try again.'
      }
    case 401:
      return {
        code: 401,
        message: 'Unauthorized',
        description: 'You are not authorized to access this page. Please login first.'
      }
    case 403:
      return {
        code: 403,
        message: 'Forbidden',
        description: 'Access to this page is forbidden. Contact admin if necessary.'
      }
    case 404:
      return {
        code: 404,
        message: 'Page Not Found',
        description: `But if you don’t change your direction,<br />
                      and if you keep looking, you may end up<br />
                      where you are heading.<br />
                      The path <b class='text-yellow-500'>${error.value?.url || route.fullPath}</b> does not exist. Please check the URL.`
      }
    case 500:
      return {
        code: 500,
        message: 'Server Error',
        description: 'Something went wrong on our server. Please try again later.'
      }
    default:
      return {
        code: status,
        message: 'Something went wrong',
        description: 'An unexpected error occurred. Please try again or contact support.'
      }
  }
})

const getIconUrl = () => {
  switch (getMessage.value.code) {
    case 404:
      return 'https://cdn.jsdelivr.net/npm/remixicon/icons/System/error-warning-line.svg'
    case 500:
      return 'https://cdn.jsdelivr.net/npm/remixicon/icons/System/server-line.svg'
    case 401:
      return 'https://cdn.jsdelivr.net/npm/remixicon/icons/System/lock-line.svg'
    case 403:
      return 'https://cdn.jsdelivr.net/npm/remixicon/icons/System/stop-line.svg'
    case 400:
      return 'https://cdn.jsdelivr.net/npm/remixicon/icons/System/alert-line.svg'
    default:
      return 'https://cdn.jsdelivr.net/npm/remixicon/icons/System/question-line.svg'
  }
}

// Set dynamic <head>
useHead({
  title: `${getMessage.value?.code} | RTYGroup`,
  meta: [
    { name: 'description', content: `Error ${getMessage.value.code}: ${getMessage.value.message}` }
  ],
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: getIconUrl() }
  ]
})

// No layout
definePageMeta({
  layout: false
})
</script>
