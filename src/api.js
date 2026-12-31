// Thin client for the FastAPI backend (see /backend).
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')
const KEY = 'bp-token'

export const getToken = () => { try { return sessionStorage.getItem(KEY) } catch { return null } }
export const setToken = (t) => { try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY) } catch { /* storage unavailable */ } }

async function request(path, { method = 'GET', body, auth } = {}) {
  const headers = {}
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  if (auth) headers.Authorization = `Bearer ${auth}`
  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on port 8000?')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    // FastAPI: detail is a string, or a list of validation errors.
    const d = data.detail
    throw new Error(Array.isArray(d) ? d.map((e) => e.msg.replace(/^Value error, /, '')).join('. ') : d || 'Request failed')
  }
  return data
}

export const register = (payload) => request('/api/register', { method: 'POST', body: payload })
export const login = (payload) => request('/api/login', { method: 'POST', body: payload })
export const fetchMe = (token) => request('/api/me', { auth: token })
export const uploadFile = (file, token, businessFunction) => {
  const body = new FormData()
  body.append('file', file)
  body.append('business_function', businessFunction)
  return request('/api/uploads', { method: 'POST', body, auth: token })
}

// Shape used by the UI (Navbar / AppShell read name, email).
export const toUser = (c) => ({ name: c.username, username: c.username, email: c.email, company: c.company_name })

export const getTemplates = () => request('/api/templates')
export const listDatasets = (token) => request('/api/datasets', { auth: token })
export const getDatasetAnalytics = (id, token) => request(`/api/datasets/${id}/analytics`, { auth: token })
