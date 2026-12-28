import { defineStore } from 'pinia'
import { acceptHMRUpdate } from 'pinia'

export const UseDefaultImageStore = defineStore('defaultImageStore', {
  actions: {
    get(event, type = 'img') {
      const target = event?.target

      if (!target || target.tagName !== 'IMG') return

      const fallbackMap = {
        img: '/images/defualtProfile.png',
        user: '/images/profile_male.png',
        avatar: '/images/profile_female.png',
      }

      const fallback = fallbackMap[type] || fallbackMap.img

      if (target.src !== new URL(fallback, window.location.origin).href) {
        target.src = fallback
      }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(UseDefaultImageStore, import.meta.hot)
  )
}