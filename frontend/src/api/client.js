import { getAuthToken } from '../auth/authStorage'

export const API_BASE = ''

function authHeaders() {
  const t = getAuthToken()
  return t ? { Authorization: `Bearer ${t}` } : {}
}

function unwrapApiBody(data) {
  if (data === null || typeof data !== 'object' || !Object.prototype.hasOwnProperty.call(data, 'success')) {
    return data
  }
  if (data.success === false) {
    const err = new Error(data.message || 'Request failed')
    err.code = data.error
    throw err
  }
  if (data.success === true && Object.prototype.hasOwnProperty.call(data, 'data')) {
    return data.data
  }
  return data
}

async function request(path, { method = 'GET', body, headers } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...authHeaders(),
      ...(headers || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json() : await res.text()

  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && data.message) ||
      (typeof data === 'string' && data) ||
      `Request failed: ${res.status}`
    const err = new Error(message)
    err.status = res.status
    if (data && typeof data === 'object' && data.error) err.code = data.error
    throw err
  }

  return unwrapApiBody(data)
}

export const api = {
  getProducts: (params) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : ''
    return request(`/api/products${qs}`)
  },
  getCategories: () => request('/api/products/categories'),
  getProduct: (id) => request(`/api/products/${encodeURIComponent(id)}`),
  createOrder: async (payload) => {
    const res = await fetch(`${API_BASE}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(payload),
    })
    const contentType = res.headers.get('content-type') || ''
    let data
    try {
      data = contentType.includes('application/json') ? await res.json() : await res.text()
    } catch {
      data = null
    }

    if (!res.ok) {
      const message =
        (typeof data === 'object' && data !== null && data.message) ||
        (typeof data === 'string' && data) ||
        `Could not place order (${res.status})`
      const err = new Error(String(message))
      err.status = res.status
      if (typeof data === 'object' && data !== null && data.error) err.code = data.error
      throw err
    }

    const unwrapped = unwrapApiBody(data)
    if (unwrapped && typeof unwrapped === 'object' && unwrapped.trackingId) {
      return unwrapped
    }
    throw new Error('Unexpected response from server when placing order.')
  },
  trackOrder: (trackingId) => request(`/api/orders/track/${encodeURIComponent(trackingId)}`),
  getReviews: (productId) => request(`/api/reviews/${encodeURIComponent(productId)}`),
  addReview: (payload) => request('/api/reviews', { method: 'POST', body: payload }),
  login: (body) => request('/api/auth/login', { method: 'POST', body }),
  register: (body) => request('/api/auth/register', { method: 'POST', body }),
}
