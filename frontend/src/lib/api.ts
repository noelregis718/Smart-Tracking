import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios';

const getBaseURL = () => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const cleanUrl = url.endsWith('/') ? url.slice(0, -1) : url;
  return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
};

const api = axios.create({
  baseURL: getBaseURL(),
});

const CACHE_TTL_MS = 120_000; // 2 minutes fresh cache across page switches
const SUMMARY_HYDRATED_RESOURCES = [
  'income',
  'budgets',
  'accounts',
  'loans',
  'investments',
  'goals',
  'expenses',
  'recurring',
] as const;

interface CacheEntry {
  response: AxiosResponse;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const inflightRequests = new Map<string, Promise<AxiosResponse>>();

/** Extract an isolated per-user cache prefix from the active JWT without external deps. */
const getUserCacheScope = (): string => {
  const token = localStorage.getItem('token');
  if (!token) return 'anon';
  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      if (payload?.userId) return `u:${payload.userId}`;
    }
  } catch {
    // Fallback to token suffix if token is malformed
  }
  return `tok:${token.slice(-16)}`;
};

const normalizePath = (url = ''): string => {
  const clean = url.startsWith('/') ? url : `/${url}`;
  return clean.replace(/\/+$/, '') || '/';
};

const serializeParams = (params?: Record<string, any>): string => {
  if (!params || typeof params !== 'object') return '';
  const entries = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .sort(([a], [b]) => a.localeCompare(b));
  if (entries.length === 0) return '';
  return '?' + entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&');
};

const buildCacheKey = (scope: string, url: string, config?: AxiosRequestConfig): string => {
  return `${scope}::${normalizePath(url)}${serializeParams(config?.params)}`;
};

const cloneResponseWithData = (base: AxiosResponse, data: any): AxiosResponse => ({
  ...base,
  data,
});

const hydrateFromSummary = (scope: string, summaryResponse: AxiosResponse) => {
  const payload = summaryResponse?.data;
  if (!payload || typeof payload !== 'object') return;
  const expiresAt = Date.now() + CACHE_TTL_MS;

  for (const resource of SUMMARY_HYDRATED_RESOURCES) {
    if (Array.isArray(payload[resource])) {
      const key = `${scope}::/${resource}`;
      responseCache.set(key, {
        response: cloneResponseWithData(summaryResponse, payload[resource]),
        expiresAt,
      });
    }
  }
};

/** Clear all cached responses and pending deduped requests (called on login/logout/401). */
export const clearApiCache = () => {
  responseCache.clear();
  inflightRequests.clear();
};

/** Invalidate cached entries for the active user matching specific path prefixes. */
export const invalidateApiCacheForPath = (url: string) => {
  const scope = getUserCacheScope();
  const path = normalizePath(url);

  if (path.startsWith('/auth') || path.startsWith('/onboarding')) {
    clearApiCache();
    return;
  }

  const prefixesToClear = new Set<string>(['/dashboard/summary']);
  const rootSegment = '/' + path.split('/').filter(Boolean)[0];
  if (rootSegment && rootSegment !== '/') {
    prefixesToClear.add(rootSegment);
  }

  if (path === '/goals/transfer') {
    prefixesToClear.add('/goals');
    prefixesToClear.add('/accounts');
  } else if (rootSegment === '/accounts') {
    prefixesToClear.add('/expenses');
  }

  for (const key of responseCache.keys()) {
    if (!key.startsWith(`${scope}::`)) {
      responseCache.delete(key);
      continue;
    }
    const keyPath = key.slice(scope.length + 2);
    for (const prefix of prefixesToClear) {
      if (keyPath === prefix || keyPath.startsWith(`${prefix}/`) || keyPath.startsWith(`${prefix}?`)) {
        responseCache.delete(key);
        break;
      }
    }
  }

  for (const key of inflightRequests.keys()) {
    if (!key.startsWith(`${scope}::`)) continue;
    const keyPath = key.slice(scope.length + 2);
    for (const prefix of prefixesToClear) {
      if (keyPath === prefix || keyPath.startsWith(`${prefix}/`) || keyPath.startsWith(`${prefix}?`)) {
        inflightRequests.delete(key);
        break;
      }
    }
  }
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearApiCache();
    }
    return Promise.reject(error);
  }
);

const rawGet = api.get.bind(api);
const rawPost = api.post.bind(api);
const rawPut = api.put.bind(api);
const rawPatch = api.patch.bind(api);
const rawDelete = api.delete.bind(api);

// Wrap GET with user-isolated TTL cache, in-flight deduplication, and summary coalescing.
api.get = (async <T = any, R = AxiosResponse<T>, D = any>(
  url: string,
  config?: AxiosRequestConfig<D>
): Promise<R> => {
  const path = normalizePath(url);
  if (path === '/auth/me') {
    return rawGet<T, R, D>(url, config);
  }

  const scope = getUserCacheScope();
  const key = buildCacheKey(scope, url, config);
  const now = Date.now();

  const cached = responseCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.response as R;
  }

  const existingPromise = inflightRequests.get(key);
  if (existingPromise) {
    return existingPromise as Promise<R>;
  }

  // If /dashboard/summary is already in flight and caller requests a base resource without query params,
  // coalesce onto the summary call so the page triggers 1 request instead of 8 parallel ones.
  const hasParams = serializeParams(config?.params) !== '';
  const summaryKey = `${scope}::/dashboard/summary`;
  const summaryInflight = inflightRequests.get(summaryKey);
  const resourceName = path.slice(1) as (typeof SUMMARY_HYDRATED_RESOURCES)[number];
  if (
    !hasParams &&
    path !== '/dashboard/summary' &&
    summaryInflight &&
    SUMMARY_HYDRATED_RESOURCES.includes(resourceName)
  ) {
    const coalesced = summaryInflight.then((summaryRes) => {
      const hydrated = responseCache.get(key);
      if (hydrated) return hydrated.response;
      const list = Array.isArray(summaryRes.data?.[resourceName]) ? summaryRes.data[resourceName] : [];
      return cloneResponseWithData(summaryRes, list);
    });
    return coalesced as Promise<R>;
  }

  const requestPromise = rawGet<T, AxiosResponse<T>, D>(url, config)
    .then((res) => {
      const ttl = path.startsWith('/external/') ? 5 * 60_000 : CACHE_TTL_MS;
      responseCache.set(key, { response: res, expiresAt: Date.now() + ttl });
      if (path === '/dashboard/summary') {
        hydrateFromSummary(scope, res);
      }
      return res;
    })
    .finally(() => {
      inflightRequests.delete(key);
    });

  inflightRequests.set(key, requestPromise);
  return requestPromise as Promise<R>;
}) as typeof api.get;

api.post = (async <T = any, R = AxiosResponse<T>, D = any>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig<D>
): Promise<R> => {
  const res = await rawPost<T, R, D>(url, data, config);
  invalidateApiCacheForPath(url);
  return res;
}) as typeof api.post;

api.put = (async <T = any, R = AxiosResponse<T>, D = any>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig<D>
): Promise<R> => {
  const res = await rawPut<T, R, D>(url, data, config);
  invalidateApiCacheForPath(url);
  return res;
}) as typeof api.put;

api.patch = (async <T = any, R = AxiosResponse<T>, D = any>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig<D>
): Promise<R> => {
  const res = await rawPatch<T, R, D>(url, data, config);
  invalidateApiCacheForPath(url);
  return res;
}) as typeof api.patch;

api.delete = (async <T = any, R = AxiosResponse<T>, D = any>(
  url: string,
  config?: AxiosRequestConfig<D>
): Promise<R> => {
  const res = await rawDelete<T, R, D>(url, config);
  invalidateApiCacheForPath(url);
  return res;
}) as typeof api.delete;

export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

export default api;
