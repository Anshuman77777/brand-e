/**
 * Analytics Service
 *
 * Authenticated API client for the Instagram Analytics & Content Intelligence
 * backend. Reuses the same token-forwarding pattern as studioService.js.
 *
 * All Instagram access tokens stay on the backend — never exposed here.
 */

import { supabase } from './supabaseClient'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

/** Get the current session's Bearer token. */
async function getAuthHeader() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('Not authenticated')
  return { Authorization: `Bearer ${session.access_token}` }
}

/** Generic authenticated fetch helper. */
async function apiFetch(path, options = {}) {
  const authHeaders = await getAuthHeader()
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(options.headers || {}),
    },
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(json?.detail || `API error ${res.status}`)
  }
  return json
}

// ---------------------------------------------------------------------------
// Sync
// ---------------------------------------------------------------------------

/**
 * Trigger a full Instagram data sync.
 * Fetches recent media + insights → stores in Supabase → AI categorization.
 * Returns { success, posts_synced, posts_analyzed, message }.
 */
export async function syncInstagramData() {
  return apiFetch('/analytics/sync', { method: 'POST' })
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

/**
 * Get aggregated metric totals across all synced posts.
 * Returns OverviewMetrics object.
 */
export async function getAnalyticsOverview() {
  return apiFetch('/analytics/overview')
}

// ---------------------------------------------------------------------------
// Posts
// ---------------------------------------------------------------------------

/**
 * Get all synced posts with per-post metrics and AI categories.
 * @param {number} limit - max posts to return (default 50)
 * Returns { posts: PostData[], total: number }.
 */
export async function getAnalyticsPosts(limit = 50) {
  return apiFetch(`/analytics/posts?limit=${limit}`)
}

// ---------------------------------------------------------------------------
// Content types
// ---------------------------------------------------------------------------

/**
 * Get performance broken down by media type (IMAGE / VIDEO / CAROUSEL_ALBUM).
 * Returns { content_types: ContentTypeMetrics[] }.
 */
export async function getContentTypePerformance() {
  return apiFetch('/analytics/content-types')
}

// ---------------------------------------------------------------------------
// AI Insights & Recommendations
// ---------------------------------------------------------------------------

/**
 * Get AI-generated insights and content recommendations.
 * Uses real aggregated numbers — never fabricated.
 * Returns { insights, recommendations, account_trend, data_summary }.
 */
export async function getAIInsights() {
  return apiFetch('/analytics/insights')
}

// ---------------------------------------------------------------------------
// Content ideas
// ---------------------------------------------------------------------------

/**
 * Generate content ideas based on historical performance patterns.
 * Returns { ideas: ContentIdea[] }.
 */
export async function generateContentIdeas() {
  return apiFetch('/analytics/ideas', { method: 'POST' })
}
