const STORAGE_KEY = 'stride_api_base_url';
const rawEnvUrl = import.meta.env.VITE_API_BASE_URL;
const ENV_DEFAULT = (
  rawEnvUrl !== undefined ? rawEnvUrl : import.meta.env.DEV ? 'http://localhost:3000' : ''
).replace(/\/+$/, '');

export function getApiBaseUrl() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved.trim()) {
      return saved.trim().replace(/\/+$/, '');
    }
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return ENV_DEFAULT;
}

export function setApiBaseUrl(url) {
  const cleaned = String(url || '').trim().replace(/\/+$/, '');
  try {
    if (cleaned) {
      localStorage.setItem(STORAGE_KEY, cleaned);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors.
  }
  return cleaned || ENV_DEFAULT;
}

async function request(path, options = {}) {
  const baseUrl = getApiBaseUrl();
  // During local Vite dev, route default /api requests through Vite's server proxy to avoid CORS issues.
  const useDevProxy = import.meta.env.DEV && baseUrl === ENV_DEFAULT;
  const targetUrl = useDevProxy ? path : `${baseUrl}${path}`;

  const res = await fetch(targetUrl, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const msg =
      (body && typeof body === 'object' && (body.message || body.error)) ||
      `Request failed with status ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.details = body;
    throw err;
  }

  return body;
}

export function fetchHealth() {
  return request('/api/health');
}

export function fetchVectorStatus() {
  return request('/api/vectors/status');
}

export function fetchDiscountInsight(payload) {
  return request('/api/copilot/discount-insight', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchProductDiscountHistory(productId) {
  return request(`/api/products/${productId}/discount-history`);
}
