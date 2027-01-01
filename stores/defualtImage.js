import { defineStore } from 'pinia'
import { acceptHMRUpdate } from 'pinia'

export const UseDefaultImageStore = defineStore('defaultImageStore', {
  actions: {
    get(event, type = 'img') {
      const target = event?.target
      if (!target || target.tagName !== ('IMG').toLowerCase()) return

      const fallbackMap = {
        img: '/images/defualtProfile.png',
        user: '/images/defualtProfile.png',
        avatar: '/images/defualtProfile.png',
        male: '/images/profile_male.png',
        female: '/images/profile_female.png',
      }

      const fallback = fallbackMap[String(type || "img").toLowerCase()] || fallbackMap.img
      if (target.dataset.fallbackApplied === "true") return

      target.dataset.fallbackApplied = "true"
      target.src = fallback
      console.log("target.src last ------------------------- ", target.src)
      // if (target.src !== new URL(fallback, window.location.origin).href) {
      //   target.src = fallback
      // }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(UseDefaultImageStore, import.meta.hot)
  )
}