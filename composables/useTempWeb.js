// // composables/useTempWeb.js
// export const useTempWeb = async () => {
//   const tempWeb = useState('temp_web', () => null)

//   if (tempWeb.value) return tempWeb

//   try {
//     const res = await fetch('/api/set_cookie', {
//       credentials: 'include'
//     })

//     if (res.ok) {
//       const cookie = document.cookie
//         .split('; ')
//         .find(row => row.startsWith('temp_web='))
//         ?.split('=')[1]

//       if (cookie) {
//         tempWeb.value = decodeURIComponent(cookie)
//         console.log('✅ temp_web cookie loaded:', tempWeb.value)
//       }
//     }
//   } catch (err) {
//     console.log('❌ Failed to fetch temp_web cookie:', err)
//   }

//   return tempWeb
// }


// export const useTempWeb = async () => {
//   const tempWeb = useCookie('temp_web')

//   if (!tempWeb.value && process.client) {
//     try {
//       const res = await $fetch('/api/set_cookie', {
//         credentials: 'include'
//       })

//       console.log('Fetched and set temp_web:', tempWeb.value)
//     } catch (err) {
//       console.error('Failed to fetch temp_web:', err)
//     }
//   }

//   return tempWeb
// }

// composables/useTempWeb.js
export const useTempWeb = () => {
  const tempWeb = useState('temp_web', () => null)
  return tempWeb
}
