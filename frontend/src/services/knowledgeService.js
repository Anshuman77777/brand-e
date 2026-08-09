const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

if (!backendUrl) {
  throw new Error('VITE_BACKEND_DEV is not configured')
}

export async function getUserDocuments(userId) {
  if (!userId) return { data: null, error: new Error('Missing user id') }

  const response = await fetch(`${backendUrl}/knowledge?user_id=${encodeURIComponent(userId)}`)
  if (!response.ok) {
    return { data: null, error: new Error('Failed to fetch documents') }
  }

  return { data: await response.json(), error: null }
}

export async function createDocument(payload) {
  const response = await fetch(`${backendUrl}/knowledge`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    return { data: null, error: new Error(errorBody?.detail || 'Failed to create document') }
  }

  return { data: await response.json(), error: null }
}

export async function deleteDocument(documentId, userId) {
  const response = await fetch(
    `${backendUrl}/knowledge/${encodeURIComponent(documentId)}?user_id=${encodeURIComponent(userId)}`,
    {
      method: 'DELETE',
    }
  )

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    return { data: null, error: new Error(errorBody?.detail || 'Failed to delete document') }
  }

  return { data: await response.json(), error: null }
}
