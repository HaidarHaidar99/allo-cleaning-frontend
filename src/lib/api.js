import { API_BASE_URL } from '../config';

// Shared, de-duplicated JSON client for public catalog data.
//
// Every public page needs the same three resources (services, products,
// settings). Previously each context and each page fired its own full
// collection request, so a single visit downloaded the whole catalog
// several times. Requests are now coalesced in memory: concurrent callers
// share one in-flight promise, and settled responses are reused for a short
// window. The backend adds HTTP caching + ETags on top of this.

const CLIENT_TTL_MS = 60 * 1000;

const memory = new Map();

export const url = {
  services: `${API_BASE_URL}/services`,
  products: `${API_BASE_URL}/products`,
  settings: `${API_BASE_URL}/settings`,
};

export function fetchJson(resourceUrl, { force = false } = {}) {
  const now = Date.now();
  const cached = memory.get(resourceUrl);

  if (!force && cached) {
    if (cached.data !== undefined && now - cached.ts < CLIENT_TTL_MS) {
      return Promise.resolve(cached.data);
    }
    if (cached.promise) {
      return cached.promise;
    }
  }

  // `force` must bypass the browser HTTP cache as well: public endpoints send
  // Cache-Control: max-age=60, so a plain fetch right after saving could
  // otherwise return the stale pre-save copy and overwrite the fresh data.
  const promise = fetch(resourceUrl, {
    headers: { Accept: 'application/json' },
    cache: force ? 'no-store' : 'default',
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      memory.set(resourceUrl, { data, ts: Date.now(), promise: null });
      return data;
    })
    .catch((error) => {
      // Drop the failed entry so the next caller can retry immediately.
      memory.delete(resourceUrl);
      throw error;
    });

  memory.set(resourceUrl, { ...(cached || {}), promise });
  return promise;
}

export function primeCache(resourceUrl, data) {
  memory.set(resourceUrl, { data, ts: Date.now(), promise: null });
}

export function invalidateCache(resourceUrl) {
  if (!resourceUrl) {
    memory.clear();
    return;
  }
  memory.delete(resourceUrl);
}

export const getServices = (options) => fetchJson(url.services, options);
export const getProducts = (options) => fetchJson(url.products, options);
export const getSettings = (options) => fetchJson(url.settings, options);
