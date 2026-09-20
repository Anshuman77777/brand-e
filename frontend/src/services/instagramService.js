/**
 * instagramService.js
 *
 * Frontend service for Instagram direct posting.
 * All sensitive credentials (access token, account ID) stay on the backend.
 *
 * Return pattern: { data, error } — consistent with all other services.
 */

import { supabase } from './supabaseClient'

const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

if (!backendUrl) {
  throw new Error('VITE_BACKEND_DEV is not configured')
}

const IG_BASE = `${backendUrl}/instagram`

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

async function handleResponse(response) {
  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    try {
      const body = await response.json()
      detail = body?.detail || detail
    } catch {
      // use default detail
    }
    return { data: null, error: new Error(detail) }
  }
  return { data: await response.json(), error: null }
}

async function getAuthHeaders() {
  const { data, error } = await supabase.auth.getSession()
  if (error || !data.session?.access_token) {
    throw new Error('You must be signed in to manage Instagram.')
  }
  return { Authorization: `Bearer ${data.session.access_token}` }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Check whether the authenticated user's Instagram account is connected.
 * @returns {{ data: { configured, token_set, account_id_set }, error }}
 */
export async function getInstagramStatus() {
  try {
    const response = await fetch(`${IG_BASE}/status`, {
      headers: await getAuthHeaders(),
    })
    return handleResponse(response)
  } catch (err) {
    return { data: null, error: new Error(err.message || 'Network error') }
  }
}

/**
 * Upload a local image file to Supabase Storage via the backend.
 * Returns the public URL for passing to publishToInstagram().
 *
 * @param {File} file - The image File object from the user's browser
 * @returns {{ data: { public_url, filename, size_bytes }, error }}
 */
export async function uploadImage(file) {
  try {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(`${IG_BASE}/upload-image`, {
      method: 'POST',
      body: formData,
      // Note: Do NOT set Content-Type header — browser sets it with boundary automatically
    })
    return handleResponse(response)
  } catch (err) {
    return {
      data: null,
      error: new Error(err.message || 'Network error. Is the backend running?'),
    }
  }
}

/**
 * Publish a post to Instagram via the backend.
 *
 * @param {string} imageUrl - The public URL of the already-uploaded image
 * @param {string} caption  - The caption (including hashtags)
 * @returns {{ data: { success, post_id, permalink, message }, error }}
 */
export async function publishToInstagram(imageUrl, caption) {
  try {
    const response = await fetch(`${IG_BASE}/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(await getAuthHeaders()),
      },
      body: JSON.stringify({ image_url: imageUrl, caption }),
    })
    return handleResponse(response)
  } catch (err) {
    return {
      data: null,
      error: new Error(err.message || 'Network error. Is the backend running?'),
    }
  }
}

/**
 * Upload a user-selected Story image, then publish its public URL.
 * @param {File} file - User-selected JPEG or PNG image
 * @returns {{ data: { success, story_id, message }, error }}
 */
export async function publishStoryToInstagram(file) {
  try {
    const uploadResult = await uploadImage(file)
    if (uploadResult.error) return uploadResult

    const response = await fetch(`${IG_BASE}/story/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(await getAuthHeaders()),
      },
      body: JSON.stringify({ image_url: uploadResult.data.public_url }),
    })
    return handleResponse(response)
  } catch (err) {
    return {
      data: null,
      error: new Error(err.message || 'Network error. Is the backend running?'),
    }
  }
}
