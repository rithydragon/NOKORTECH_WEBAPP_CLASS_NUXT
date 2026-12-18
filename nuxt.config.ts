
import { version } from 'vue'
import getComponentPaths from './utils/getComponentPaths'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',

  devtools: {
    enabled: false
  },

  ssr: false,

  modules: [
    '@nuxtjs/i18n',
    '@nuxt/ui',
    '@nuxtjs/tailwindcss'
  ],

  components: getComponentPaths(),

  imports: {
    dirs: ['stores', 'composables', 'utils']
  },

  devServer: {
    host: '0.0.0.0',
    port: 3000
  },

  vite: {
    assetsInclude: [
      '**/*.woff',
      '**/*.woff2',
      '**/*.ttf'
    ]
  },

  image: {
    provider: 'static'
  },

  plugins: [
    '~/plugins/plugin.js'
  ],

  css: [
    './assets/styles/main.scss',
    './assets/css/tailwind.css'
  ],

  app: {
    rootId: 'nokortech',
    rootTag: 'nokortech-main',
    baseURL: '/',

    pageTransition: {
      name: 'page',
      mode: 'out-in'
    },

    layoutTransition: {
      name: 'layout',
      mode: 'out-in'
    },

    head: {
      title: 'NOKORTECH LMS',

      htmlAttrs: {
        lang: 'en'
      },

      bodyAttrs: {
        class: 'nokortech-com-body'
      },

      meta: [
        { charset: 'utf-8' },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1'
        },
        {
          name: 'description',
          content: 'NokorTech LMS Class Teaching Control'
        }
      ],

      link: [
        {
          rel: 'icon',
          href: '/NOKORTECH-LOGO.png',
          type: 'image/png'
        },
        {
          rel: 'stylesheet',
          href: 'https://cdnjs.cloudflare.com/ajax/libs/remixicon/4.5.0/remixicon.css'
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com'
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com'
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Moul&display=swap'
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Siemreap&display=swap'
        }
      ]
    }
  },

  i18n: {
    locales: [
      {
        code: 'en',
        name: 'English',
        iso: 'en-US',
        file: 'en.json',
        flag: 'https://flagcdn.com/w320/gb.png'
      },
      {
        code: 'km',
        name: 'Khmer',
        iso: 'km-KH',
        file: 'km.json',
        flag: 'https://flagcdn.com/w320/kh.png'
      }
    ],

    lazy: true,
    defaultLocale: 'en',
    langDir: 'lang',
    strategy: 'prefix_except_default'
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

  tailwindcss: {
    configPath: 'tailwind.config',
    exposeConfig: {
      level: 2
    },
    viewer: true
  },

  colorMode: {
    preference: 'light',
    fallback: 'light'
  }
})
