import supabase from './supabaseClient'

async function backendRequest(path, options = {}) {
  const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

  if (!backendUrl) {
    throw new Error('VITE_BACKEND_DEV is not configured')
  }

  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('Authentication session expired')
  }

  const response = await fetch(`${backendUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  const body = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(body?.detail || 'Failed to load daily intelligence')
  }

  return body
}

export async function getDailyIntelligence() {
  try {
    const data = await backendRequest('/api/daily-intelligence')
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}
