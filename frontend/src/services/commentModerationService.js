const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

if (!backendUrl) {
  throw new Error('VITE_BACKEND_DEV is not configured')
}

export async function getCommentModerationRules(userId) {
  if (!userId) return { data: null, error: new Error('Missing user id') }

  const response = await fetch(`${backendUrl}/comment-moderation?user_id=${encodeURIComponent(userId)}`)
  if (!response.ok) {
    return { data: null, error: new Error('Failed to fetch comment moderation rules') }
  }

  return { data: await response.json(), error: null }
}

export async function createCommentModerationRule(payload) {
  const response = await fetch(`${backendUrl}/comment-moderation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    return { data: null, error: new Error(errorBody?.detail || 'Failed to create comment moderation rule') }
  }

  return { data: await response.json(), error: null }
}

export async function deleteCommentModerationRule(ruleId, userId) {
  const response = await fetch(
    `${backendUrl}/comment-moderation/${encodeURIComponent(ruleId)}?user_id=${encodeURIComponent(userId)}`,
    {
      method: 'DELETE',
    }
  )

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    return { data: null, error: new Error(errorBody?.detail || 'Failed to delete comment moderation rule') }
  }

  return { data: await response.json(), error: null }
}

export async function deleteAllCommentModerationRules(userId) {
  const response = await fetch(`${backendUrl}/comment-moderation?user_id=${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    return { data: null, error: new Error(errorBody?.detail || 'Failed to delete all comment moderation rules') }
  }

  return { data: await response.json(), error: null }
}

export async function updateCommentModerationRule(ruleId, userId, similarity_threshold) {
  const response = await fetch(
    `${backendUrl}/comment-moderation/${encodeURIComponent(ruleId)}?user_id=${encodeURIComponent(userId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ similarity_threshold }),
    }
  )

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    return { data: null, error: new Error(errorBody?.detail || 'Failed to update comment moderation rule') }
  }

  return { data: await response.json(), error: null }
}
