export async function useHttp(endpoint, options = {}) {
  const {
    method = 'GET',
    data = {},
    headers = {},
    filters = {},
  } = options;

  try {
    const { $config } = useNuxtApp();
    // const baseURL = 'http://localhost:65532';
        const baseURL1 = process.env.NODE_ENV === 'production' ? 'https://nokortech-teacher-class-nodejs.onrender.com' : 'http://localhost:65532'
 const baseURL =
          process.env.NODE_ENV === 'production'
            ? 'https://www.nokortech.lmsapi.angkordragon.space'
            : 'http://localhost:65532'
    // const baseURL = process.env'https://nokortech-teacher-class-nodejs.onrender.com';
    // const baseURL = 'https://www.nokortech.lmsapi.angkordragon.space' || 'http://localhost:65532';
    // const baseURL = $config.public.apiBase ?? 'https://www.nokortech.lmsapi.angkordragon.space';

    // Get token from cookies with proper fallback
    const token = useCookie('rty_access_token').value ||
      useCookie('rty_auth_token').value ||
      '';

    // const token = useCookie('rty_access_token').value |

    // Prepare headers
    const defaultHeaders = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    };

    // Build URL with query params for GET requests
    let url = `${baseURL}${endpoint}`;
    if (method.toUpperCase() === 'GET' && data && Object.keys(data).length > 0) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      }
      url += `?${params.toString()}`;
    }
    // Make the API call
    const response = await $fetch(url, {
      method,
      headers: defaultHeaders,
      body: method !== 'GET' ? data : undefined,
      ...options,
    });

    // Apply filters if provided and response is array
    let resultData = response;
    if (filters && Object.keys(filters).length > 0 && Array.isArray(resultData)) {
      resultData = resultData.filter(item => {
        return Object.entries(filters).every(([key, value]) => {
          const itemValue = item[key] !== undefined ? String(item[key]) : '';
          const filterValue = String(value);
          return itemValue.toLowerCase().includes(filterValue.toLowerCase());
        });
      });
    }
    return { data: resultData, error: null };
  } catch (error) {
    const route = useRoute();
    const isLoginPage = route.path.includes('/auths/login');
    const isTokenPresent = !!(useCookie('rty_access_token').value || useCookie('rty_auth_token').value);
    const isPublicApi = endpoint.startsWith('/public') || endpoint.includes('/open');
    const status = error.response?.status

    if (status === 401 && !isPublicApi && !isLoginPage && isTokenPresent && process.client) {
      console.warn('[Auth] Auto-logout triggered due to 401')
      // Clear auth cookies
      useCookie('rty_access_token').value = null
      useCookie('rty_auth_token').value = null
      useCookie('rty_refresh_token').value = null
      useCookie('i18n_redirected').value = null

      // Redirect to login
      const currentPath = route.fullPath
      navigateTo(`/auths/login?next=${encodeURIComponent(currentPath)}`, {
        replace: true
      })
      return { data: null, error: 'Unauthorized - Redirected to login' }
    }

    // Log error in development
    if (process.dev) {
      console.error('API Error:', {
        message: error.message,
        status: status,
        data: error.data,
      })
    }

    const errorMessage = error.data?.message || error.message || 'Unknown error occurred';
    return { data: null, error: errorMessage };
  }
}
