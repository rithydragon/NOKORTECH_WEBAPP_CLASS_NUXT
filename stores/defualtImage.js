
import { defineStore } from 'pinia'
import { acceptHMRUpdate } from 'pinia'

export const UseDefaultImageStore = defineStore('defaultImageStore', {
  actions: {
    get(event, type) {
      const target = event.target
      if (!target || !target.tagName || target.tagName !== 'IMG') return
      const fallbackMap = {
        img: '/images/defualtProfile.png',
        user: '/images/profile_male.png',
        avatar: '/images/profile_female.png',
      }
      // Fallback for unknown or empty types
      const fallback = fallbackMap[type] || fallbackMap['img']
      target.src = fallback
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(UseDefaultImageStore, import.meta.hot))
}

