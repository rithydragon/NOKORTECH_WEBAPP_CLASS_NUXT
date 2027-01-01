import axios from 'axios';
import  getUrl  from '../utils/getUrl.js'

export async function useHttp(endpoint, defaultOptions = {}) {
  const isOnline = useOnline()
  const route = useRoute();
  const config = useRuntimeConfig();
  const userCatch = useUserData().value
  const i18nCookie = useCookie('i18n_redirected');
  // if (!isOnline.value) {
  //     throw {
  //       response: {
  //         data: {
  //           Message: "No internet connection",
  //           StatusCode: 1001,
  //         },
  //       },
  //     };
  //   }

  // const deviceId = getDeviceId()
  if (!defaultOptions.isGlobal) {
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
    const token = userCatch?.access_token;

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
      const isPublicApi =
        typeof endpoint === 'string' && (endpoint.startsWith('/public') || endpoint.includes('/open'));

      if (status === 401 && !isPublicApi && import.meta.client) {
        console.warn('[Auth] Auto-logout triggered due to 401');
        userCatch = null
        i18nCookie.value = null;

        const currentPath = route.fullPath;
        navigateTo(localePath(`/login?next=${encodeURIComponent(currentPath)}`), { replace: true })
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