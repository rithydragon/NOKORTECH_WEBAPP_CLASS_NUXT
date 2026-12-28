// composables/useHttp.js
// Nuxt ^3.15 auto-imports everything exported from /composables, so no import is needed at call sites.
// Requires: npm i axios
import axios from 'axios';
import  getUrl  from '../utils/getUrl.js'

/**
 * Axios-based HTTP composable. Never throws; resolves to refs.
 *
 *   const { data, error, pending, execute } = await useHttp('/users', { data: { page: 1 } });
 *   if (error.value) { ... }
 *   await execute({ data: { page: 2 } }); // refetch, updates the same refs
 *
 * Options: method, data, headers, filters, immediate (default true),
 * plus any axios request option (timeout, signal, responseType, ...).
 *
 * Base URL comes from runtimeConfig.public.apiBase (nuxt.config.ts):
 *   runtimeConfig: { public: { apiBase: process.env.NUXT_PUBLIC_API_BASE } }
 */
export async function useHttp(endpoint, defaultOptions = {}) {
  // Resolve Nuxt composables synchronously, BEFORE any await, so context is never lost.
  const nuxtApp = useNuxtApp();
  const route = useRoute();
  const config = useRuntimeConfig();
  const accessCookie = useCookie('rty_access_token');
  const authCookie = useCookie('rty_auth_token');
  const refreshCookie = useCookie('rty_refresh_token');
  const i18nCookie = useCookie('i18n_redirected');
  // const deviceId = getDeviceId()
  if (defaultOptions.isGlobal) {
    await useRefreshToken();
  }

  const data = ref(null);
  const error = ref(null);
  const pending = ref(false);

  const buildUrl = (path) => {
    if (/^https?:\/\//i.test(path)) return path;
    const base = (config.public.apiBase || '').replace(/\/+$/, '');
    return `${base}/${String(path).replace(/^\/+/, '')}`;
  };

  const applyFilters = (list, filters) =>
    list.filter((item) =>
      Object.entries(filters).every(([key, value]) => {
        const itemValue = item[key] !== undefined && item[key] !== null ? String(item[key]) : '';
        return itemValue.toLowerCase().includes(String(value).toLowerCase());
      })
    );

  async function execute(overrideOptions = {}) {
    const {
      method = 'GET',
      data: payload = {},
      headers = {},
      filters = {},
      immediate, // eslint-disable-line no-unused-vars
      isGlobal, // eslint-disable-line no-unused-vars
      ...axiosOptions
    } = { ...defaultOptions, ...overrideOptions };

    const verb = method.toUpperCase();
    const token = accessCookie.value || authCookie.value || '';

    pending.value = true;
    error.value = null;

    try {
      const response = await axios.request({
        url: getUrl(endpoint),
        method: verb,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
        },
        params: verb === 'GET' ? payload : undefined, // axios skips undefined/null values
        data: verb !== 'GET' ? payload : undefined,
        ...axiosOptions,
      });

      let result = response.data;
      if (filters && Object.keys(filters).length > 0 && Array.isArray(result)) {
        result = applyFilters(result, filters);
      }
      data.value = result;
    } catch (err) {
      data.value = null;
      const status = err.response?.status;
      const isLoginPage = route.path.includes('/auths/login');
      const isTokenPresent = !!(accessCookie.value || authCookie.value);
      const isPublicApi =
        typeof endpoint === 'string' && (endpoint.startsWith('/public') || endpoint.includes('/open'));

      if (status === 401 && !isPublicApi && !isLoginPage && isTokenPresent && import.meta.client) {
        console.warn('[Auth] Auto-logout triggered due to 401');

        accessCookie.value = null;
        authCookie.value = null;
        refreshCookie.value = null;
        i18nCookie.value = null;

        const currentPath = route.fullPath;
        navigateTo(`/auths/login?next=${encodeURIComponent(currentPath)}`, { replace: true })
        // nuxtApp.runWithContext(() =>
        // );

        error.value = 'Unauthorized - Redirected to login';
      } else {
        if (import.meta.dev) {
          console.error('API Error:', {
            message: err.message,
            status,
            data: err.response?.data,
          });
        }
        error.value = err.response?.data?.Message || err.message || 'Unknown error occurred';
      }
    } finally {
      pending.value = false;
    }
  }

  if (defaultOptions.immediate !== false) {
    await execute();
  }

  return { data, error, pending, execute };
}