const API_BASE = '/api/v1'

export function getToken() {
  return sessionStorage.getItem('relay_access_token')
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken()

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.detail || `Request failed (${response.status})`)
  }

  if (response.status === 204) return undefined as T
  return response.json()
}
