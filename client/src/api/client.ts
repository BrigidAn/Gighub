import { clearToken, getToken } from './token'

const API_URL = import.meta.env.VITE_API_URL as string

export class ApiError extends Error {
  status: number
  fieldErrors?: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors?: Record<string, string[]>) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = getToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })

  if (res.status === 204) {
    return undefined as T
  }

  if (res.status === 401 && token) {
    clearToken();
    window.dispatchEvent(new Event("auth:logout"));
  }

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    const message = data?.message ?? data?.title ?? `Request failed (${res.status})`
    throw new ApiError(res.status, message, data?.errors)
  }

  return data as T
}