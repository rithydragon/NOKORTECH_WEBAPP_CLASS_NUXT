import { version } from 'vue'
import getComponentPaths from './utils/getComponentPaths'
const {env } = process
const production = env.NODE_ENV === 'production' ? true : false
console.log("production ============ ", production)

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',

  devtools: { enabled: false },

  ssr: production,
  spaLoadingTemplate: './spa-loading-template.html',
  experimental: {
    spaLoadingTemplateLocation: 'within',
  },

  // @nuxt/ui v4 ships Tailwind v4 itself. Do not add @nuxtjs/tailwindcss
  modules: ['@nuxtjs/i18n', '@nuxt/ui','@pinia/nuxt',],

  components: getComponentPaths(),

  imports: {
    dirs: ['stores', 'composables', 'utils']
  },

  devServer: { port: 4000 },

  vite: {
    assetsInclude: ['**/*.woff', '**/*.woff2', '**/*.ttf']
  },

  plugins: ['~/plugins/plugin.ts'],

  css: [
    '~/assets/styles/main.scss',
    '~/assets/css/tailwind.css'
  ],

  app: {
    rootId: 'nokortech',
    rootTag: 'nokortech-main',
    baseURL: '/',
    buildAssetsDir: '_nokortech',

    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' },

    head: {
      title: 'NOKORTECH LMS',
      htmlAttrs: { lang: 'en' },
      bodyAttrs: { class: 'nokortech-com-body' },

      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'NokorTech LMS Class Teaching Control'
        }
      ],

      link: [
        { rel: 'icon', href: '/NOKORTECH-LOGO.png', type: 'image/png' },
        { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/remixicon@4.9.1/fonts/remixicon.min.css' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: ''
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Moul&family=Siemreap&display=swap'
        }
      ]
    }
  },

  i18n: {
    locales: [
      {
        code: 'en',
        name: 'English',
        language: 'en-US',
        file: 'en.json',
        dir: 'ltr',
        flag: 'https://flagcdn.com/w320/gb.png'
      },
      {
        code: 'km',
        name: 'Khmer',
        language: 'km-KH',
        file: 'km.json',
        dir: 'ltr',
        flag: 'https://flagcdn.com/w320/kh.png'
      }
    ],
    defaultLocale: 'en',
    langDir: 'lang',
    strategy: 'prefix_except_default',
    lazy: true,
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
      alwaysRedirect: false,
      fallbackLocale: 'en'
    },

    compilation: {
      strictMessage: false
    }
  },

  nitro: {
    routeRules: {
      '/api/**': {
        cors: true,
        headers: {
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Allow-Origin':
            'https://nokortechclass.app.riththydragon.site'
        }
      }
    }
  },

  runtimeConfig: {
    public: {
      appName: process.env.APP_NAME || 'NOKOR TECH',
      baseUrl:
        process.env.BASE_URL ||
        'https://nokortechclass.app.riththydragon.site',
      apiBase:
        process.env.API_BASE_URL ||
        'https://nokortechclass.app.riththydragon.site',
      version,
      dateFormat: 'MMM dd, YYYY',
      timeFormat: 'hh:mm:ss aa'
    }
  },

  colorMode: {
    preference: 'light',
    fallback: 'light'
  }
})