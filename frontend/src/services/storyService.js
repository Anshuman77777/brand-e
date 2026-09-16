import { getProductCatalogue } from './productService'
import supabase from './supabaseClient'

const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

if (!backendUrl) {
  throw new Error('VITE_BACKEND_DEV is not configured')
}

async function postStory(body) {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    if (sessionError || !session?.access_token) {
      throw new Error('Authentication session expired. Please sign in again.')
    }

    const response = await fetch(`${backendUrl}/studio/story`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      let detail = `Request failed (${response.status})`
      try {
        const errorBody = await response.json()
        detail = errorBody?.detail || detail
      } catch {
        // Use the status fallback when the response is not JSON.
      }
      return { data: null, error: new Error(detail) }
    }

    return { data: await response.json(), error: null }
  } catch (error) {
    return {
      data: null,
      error: new Error(error.message || 'Network error. Is the backend running?'),
    }
  }
}

export async function loadStoryProducts() {
  return getProductCatalogue()
}

export async function generateStory(productId, goal, tone, imageUrl) {
  return postStory({
    product_id: productId,
    goal,
    tone,
    image_url: imageUrl,
  })
}
