/**
 * studioService.js
 *
 * Frontend service for the AI Content Studio.
 * All calls go to the backend — the Groq API key is NEVER exposed here.
 *
 * Return pattern: { data, error } — consistent with all other services.
 */

const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

if (!backendUrl) {
  throw new Error('VITE_BACKEND_DEV is not configured')
}

const STUDIO_BASE = `${backendUrl}/studio`

// ---------------------------------------------------------------------------
// Internal helper
// ---------------------------------------------------------------------------

async function post(endpoint, body) {
  try {
    const response = await fetch(`${STUDIO_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      let detail = `Request failed (${response.status})`
      try {
        const errorBody = await response.json()
        detail = errorBody?.detail || detail
      } catch {
        // use default detail
      }
      return { data: null, error: new Error(detail) }
    }

    const data = await response.json()
    return { data, error: null }
  } catch (err) {
    return {
      data: null,
      error: new Error(err.message || 'Network error. Is the backend running?'),
    }
  }
}

async function get(endpoint) {
  try {
    const response = await fetch(`${STUDIO_BASE}${endpoint}`)
    if (!response.ok) {
      return { data: null, error: new Error(`Request failed (${response.status})`) }
    }
    return { data: await response.json(), error: null }
  } catch (err) {
    return { data: null, error: new Error(err.message || 'Network error') }
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Check whether Groq and image generation are configured on the backend.
 * @returns {{ groq_configured, image_generation_configured, groq_model }}
 */
export async function getStudioStatus() {
  return get('/status')
}

/**
 * Generate 5–10 trend-inspired post ideas for the business.
 * @param {object} context - BusinessContext fields
 * @returns {{ data: { ideas: PostIdea[] }, error }}
 */
export async function generatePostIdeas(context) {
  return post('/post-ideas', { context })
}

/**
 * Generate a caption set for a specific post idea.
 * @param {object} context
 * @param {object} idea - { title, content_concept, hook }
 * @returns {{ data: { main_caption, alternative_caption, opening_hook, cta }, error }}
 */
export async function generateCaption(context, idea) {
  return post('/caption', {
    context,
    idea_title: idea?.title ?? '',
    idea_concept: idea?.content_concept ?? '',
    idea_hook: idea?.hook ?? '',
  })
}

/**
 * Generate grouped hashtags for a post.
 * @param {object} context
 * @param {object} idea - { title, content_concept }
 * @returns {{ data: { high_reach, niche, low_competition, location }, error }}
 */
export async function generateHashtags(context, idea) {
  return post('/hashtags', {
    context,
    idea_title: idea?.title ?? '',
    idea_concept: idea?.content_concept ?? '',
  })
}

/**
 * Generate a content calendar.
 * @param {object} context
 * @param {number} days - 7, 14, or 30
 * @returns {{ data: { entries: CalendarEntry[] }, error }}
 */
export async function generateContentCalendar(context, days = 7) {
  return post('/calendar', { context, days })
}

/**
 * Ask the AI marketing assistant a question.
 * @param {object} context
 * @param {string} question
 * @returns {{ data: { answer: string }, error }}
 */
export async function generateMarketingAdvice(context, question) {
  return post('/advice', { context, question })
}

/**
 * Generate a high-quality image generation prompt.
 * @param {object} context
 * @param {object} idea - { title, content_concept }
 * @param {string} platform - e.g. "Instagram Post"
 * @param {string} visualStyle - optional style notes
 * @returns {{ data: { image_prompt, aspect_ratio, style_notes }, error }}
 */
export async function generateImagePrompt(context, idea, platform, visualStyle = '') {
  return post('/image-prompt', {
    context,
    idea_title: idea?.title ?? '',
    idea_concept: idea?.content_concept ?? '',
    platform,
    visual_style: visualStyle,
  })
}
