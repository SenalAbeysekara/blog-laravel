import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: { Accept: 'application/json' },
})

export async function apiRequest(path, method = 'GET', data = null, token = null, isFormData = false) {
  const auth = token || localStorage.getItem('auth_token')
  const headers = {}
  if (auth) headers['Authorization'] = `Bearer ${auth}`

  const config = {
    url: path,
    method: (method || 'GET').toLowerCase(),
    headers,
  }

  if (data) {
    if (data instanceof FormData || isFormData) {
      config.data = data
    } else {
      config.data = data
      config.headers['Content-Type'] = 'application/json'
    }
  }

  try {
    const res = await api.request(config)
    return res.data
  } catch (err) {
    if (err.response && err.response.data) {
      const e = new Error(err.response.data.message || 'Request failed')
      e.data = err.response.data
      throw e
    }
    throw err
  }
}

export function getErrorMessage(error) {
  if (error?.message) return error.message
  return 'Something went wrong. Please try again.'
}

export function getBackendOrigin() {
  return API_BASE.replace(/\/api\/?$/, '')
}
