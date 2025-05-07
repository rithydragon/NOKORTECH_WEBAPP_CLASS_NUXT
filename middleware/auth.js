import { useAuthStore } from '~/stores/auth'
const toast = useToast()

// Define route patterns
const publicRoutes = ['/auths/login', '/auths/register', '/auths/forgot-password'];
const authRoutes = ['/auths/login', '/auths/register']

export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()
  const token = useCookie('rty_access_token')?.value || auth.token

  // 1. Allow public routes, but redirect if already authenticated
  if (publicRoutes.includes(to.path)) {
    if (auth.isAuthenticated && authRoutes.includes(to.path)) {
      return navigateTo('/')
    }
    return
  }

  // 2. Check if token exists

  if (!token) {
    return handleUnauthorized(to, 'Missing or expired token. Please login again.')
  }

   // 3. Check authentication state  // by DeepSeek
   if (!auth.isAuthenticated) {
    try {
      // Attempt to refresh or validate the token
      const refreshed = await auth.refreshToken();
      if (!refreshed) {
        return handleUnauthorized(to, 'Session expired. Please login again.');
      }
    } catch (error) {
      return handleUnauthorized(to, 'Authentication check failed');
    }
  }

  // 3. Check if user is still authenticated
  try {
    // await auth.verifyToken();
    const isStillValid = await auth.checkAuthState()
    if (!isStillValid) {
      return handleUnauthorized(to, 'Session expired. Please login again.')
    }

    // 4. Check for role restrictions
    if (to.meta.requiresRole && !hasRequiredRole(to, auth.user?.role)) {
      toast.add({ color: 'red', title: 'Access denied: insufficient role' })
      return navigateTo('/')
    }

  } catch (error) {
    console.error('Auth check error:', error)
    return handleUnauthorized(to, 'Authentication error. Please login again.')
  }

    // 5. Role-based authorization   // by DeepSeek
    if (to.meta.requiresRole && !hasRequiredRole(to, auth.user?.role)) {
      toast.add({ color: 'red', title: 'Insufficient permissions' });
      return navigateTo(auth.user ? '/' : '/auths/login');
    }
})

function handleUnauthorized(to, message = 'Unauthorized') {
  if (process.client) {
    const toast = useToast()
    toast.add({ color: 'red', title: message })
    console.warn('Unauthorized access:', message)
  }

  return navigateTo(`/auths/login?next=${encodeURIComponent(to.fullPath)}`, {
    replace: true,
  })

    // // Clear invalid auth state // by DeepSeek
    // const auth = useAuthStore();
    // auth.$reset();
    
    // // Remove token cookie
    // const token = useCookie('auth_token');
    // token.value = null;
  
    // if (process.client) {
    //   toast.add({ color: 'red', title: message });
    // }
  
    // return navigateTo({
    //   path: '/auths/login',
    //   query: { next: to.fullPath }
    // }, {
    //   replace: true,
    //   external: false
    // });
}

function hasRequiredRole(to, userRole) {
  const requiredRole = to.meta?.requiresRole
  if (!requiredRole) return true
  if (!userRole) return false

  return Array.isArray(requiredRole)
    ? requiredRole.includes(userRole)
    : requiredRole === userRole
}
