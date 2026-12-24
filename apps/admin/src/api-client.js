/**
 * Thin fetch wrapper for the admin API — the only place that knows the base URL and
 * how the bearer token is attached. Every feature module calls through this, never
 * `fetch` directly, so swapping auth schemes later touches one file.
 */
const API_BASE = window.__ADMIN_API_BASE__ || 'http://localhost:8788'

export function getToken() {
  return localStorage.getItem('adminToken') || ''
}

export function setToken(token) {
  localStorage.setItem('adminToken', token)
}

export async function adminFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${getToken()}`,
      ...options.headers,
    },
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(body?.error || `Request failed (${res.status})`)
  }
  return body?.data
}
