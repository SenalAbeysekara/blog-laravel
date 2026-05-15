const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export async function apiRequest(path, method, data, token, isFormData = false) {
  const headers = {
    Accept: 'application/json',
  }

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: data
      ? isFormData
        ? data
        : JSON.stringify(data)
      : null,
  })

  let responseData

  try {
    responseData = await response.json()
  } catch {
    responseData = {}
  }

  if (!response.ok) {
    const requestError = new Error('Request failed')
    requestError.data = responseData
    throw requestError
  }

  return responseData
}

export function getErrorMessage(error) {
  if (!error?.data) {
    return 'Something went wrong. Please try again.'
  }

  if (error.data.message) {
    return error.data.message
  }

  if (error.data.errors) {
    const firstGroup = Object.values(error.data.errors)[0]
    if (Array.isArray(firstGroup) && firstGroup.length > 0) {
      return firstGroup[0]
    }
  }

  return 'Request failed. Please verify your inputs.'
}

export function getBackendOrigin() {
  return API_BASE.replace(/\/api\/?$/, '')
}
