// Define route patterns
const publicRoutes = ['/auths/login', '/auths/register', '/auths/forgot_password']
const authRoutes = ['/auths/login', '/auths/register']

function isTokenValid(userData, accessToken) {
  if (!accessToken) return false
  if (userData?.expires_at && Date.now() >= Number(userData.expires_at)) return false
  return true
}

export default defineNuxtRouteMiddleware(async (to) => {
  const userData = useUserData().value
  console.log("User data middleware ---------- ", userData)
  const accessToken = useCookie('rty_access_token').value || userData?.access_token

  // 1. Allow public routes, but redirect if already authenticated
  if (to.meta?.public === true || publicRoutes.includes(to.path)) {
    if (isTokenValid(userData, accessToken) && authRoutes.includes(to.path)) {
      return navigateTo('/', { replace: true })
    }
    return
  }

  // 2. Check access token; if missing/expired, try refreshing via composables/auth.js (useAuth)
  if (!isTokenValid(userData, accessToken)) {
    if (userData?.refresh_token || useCookie('rty_refresh_token')) {
      const { data, error } = await useAuth()
      if (error?.value || !data?.value?.access_token) {
        clearUserData()
        return handleUnauthorized(to, 'Session expired. Please login again.')
      }
    } else {
      return handleUnauthorized(to, 'Missing or expired token. Please login again.')
    }
  }
})

function handleUnauthorized(to, message = 'Unauthorized') {
  if (import.meta.client) {
    console.warn('Unauthorized access:', message)
  }
  return navigateTo(`/auths/login?next=${encodeURIComponent(to.fullPath)}`, {
    replace: true,
  })
}