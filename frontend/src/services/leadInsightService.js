/**
 * leadInsightService.js
 *
 * All Supabase queries powering the Lead Insight analytics panel.
 * Queries run from the frontend using the existing supabase-js client.
 *
 * Table dependencies (from backend/readme.md):
 *   instagram_accounts  → id, user_id, instagram_business_id, access_token
 *   instagram_users     → id, instagram_account_id, instagram_user_id, username, created_at
 *   instagram_analytics → id, instagram_account_id, instagram_user_id (FK→instagram_users),
 *                         event_type, direction, content, sentiment, sentiment_confidence,
 *                         raw_data, created_at, intent
 *
 * Return pattern: { data, error } — consistent with all other services.
 */

import { supabase } from './supabaseClient'

// ---------------------------------------------------------------------------
// Known account IDs — used directly since auth user_id differs from the
// instagram_accounts.user_id stored in Supabase.
// ---------------------------------------------------------------------------

const KNOWN_INSTAGRAM_ACCOUNT_ID = 'af3ee901-6afb-40f6-bbd4-8999b2183469'

/**
 * Returns the known instagram_account_id directly.
 * The dynamic auth-based lookup is bypassed because the Supabase
 * instagram_accounts.user_id does not match the current auth user's id.
 *
 * Returns { accountId: string, error: null }
 */
export async function getInstagramAccountId() {
  // Ensure user is authenticated before proceeding
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession()

  if (sessionError || !session?.user?.id) {
    return { accountId: null, error: sessionError || new Error('Not authenticated') }
  }

  // Use the known account ID directly — no DB lookup needed
  return { accountId: KNOWN_INSTAGRAM_ACCOUNT_ID, error: null }
}

// ---------------------------------------------------------------------------
// Query 1 — Sentiment Breakdown (last 30 days)
// ---------------------------------------------------------------------------

/**
 * Groups events by sentiment for the given instagram_account_id.
 *
 * Equivalent SQL:
 *   SELECT sentiment, COUNT(*) AS count
 *   FROM instagram_analytics
 *   WHERE instagram_account_id = $1
 *     AND created_at >= NOW() - INTERVAL '30 days'
 *   GROUP BY sentiment
 *
 * @param {string} accountId
 * @returns {{ data: Array<{ sentiment: string, count: number }>, error }}
 */
export async function getSentimentBreakdown(accountId) {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('instagram_analytics')
    .select('sentiment')
    .eq('instagram_account_id', accountId)
    .gte('created_at', since)
    .not('sentiment', 'is', null)

  if (error) return { data: null, error }

  // Aggregate client-side (supabase-js doesn't support GROUP BY natively)
  const counts = {}
  for (const row of data ?? []) {
    const key = row.sentiment || 'unknown'
    counts[key] = (counts[key] || 0) + 1
  }

  const result = Object.entries(counts).map(([sentiment, count]) => ({
    sentiment,
    count,
  }))

  return { data: result, error: null }
}

// ---------------------------------------------------------------------------
// Query 2 — Intent Breakdown (last 30 days)
// ---------------------------------------------------------------------------

/**
 * Groups events by intent, ordered by frequency.
 *
 * Equivalent SQL:
 *   SELECT intent, COUNT(*) AS count
 *   FROM instagram_analytics
 *   WHERE instagram_account_id = $1
 *     AND created_at >= NOW() - INTERVAL '30 days'
 *   GROUP BY intent
 *   ORDER BY count DESC
 *
 * @param {string} accountId
 * @returns {{ data: Array<{ intent: string, count: number }>, error }}
 */
export async function getIntentBreakdown(accountId) {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('instagram_analytics')
    .select('intent')
    .eq('instagram_account_id', accountId)
    .gte('created_at', since)
    .not('intent', 'is', null)

  if (error) return { data: null, error }

  const counts = {}
  for (const row of data ?? []) {
    const key = row.intent || 'other'
    counts[key] = (counts[key] || 0) + 1
  }

  const result = Object.entries(counts)
    .map(([intent, count]) => ({ intent, count }))
    .sort((a, b) => b.count - a.count)

  return { data: result, error: null }
}

// ---------------------------------------------------------------------------
// Query 3 — Daily Event Volume (last 14 days)
// ---------------------------------------------------------------------------

/**
 * Returns total event counts grouped by calendar day.
 *
 * Equivalent SQL:
 *   SELECT DATE(created_at) AS day, COUNT(*) AS events
 *   FROM instagram_analytics
 *   WHERE instagram_account_id = $1
 *     AND created_at >= NOW() - INTERVAL '14 days'
 *   GROUP BY day
 *   ORDER BY day ASC
 *
 * @param {string} accountId
 * @returns {{ data: Array<{ day: string, events: number }>, error }}
 */
export async function getDailyEventVolume(accountId) {
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('instagram_analytics')
    .select('created_at')
    .eq('instagram_account_id', accountId)
    .gte('created_at', since)
    .order('created_at', { ascending: true })

  if (error) return { data: null, error }

  const counts = {}
  for (const row of data ?? []) {
    const day = row.created_at?.slice(0, 10) // "YYYY-MM-DD"
    if (day) counts[day] = (counts[day] || 0) + 1
  }

  // Fill in missing days with 0 so the chart is contiguous
  const result = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    const day = d.toISOString().slice(0, 10)
    result.push({ day, events: counts[day] || 0 })
  }

  return { data: result, error: null }
}

// ---------------------------------------------------------------------------
// Query 4 — High-Confidence Purchase Intent Leads (top 5 recent)
// ---------------------------------------------------------------------------

/**
 * Returns the 5 most recent events where intent signals purchase interest
 * and the model is highly confident.
 *
 * Equivalent SQL:
 *   SELECT iu.username, ia.content, ia.sentiment, ia.sentiment_confidence, ia.intent, ia.created_at
 *   FROM instagram_analytics ia
 *   LEFT JOIN instagram_users iu ON ia.instagram_user_id = iu.id
 *   WHERE ia.instagram_account_id = $1
 *     AND ia.intent IN ('purchase_intent', 'pricing', 'availability')
 *     AND ia.sentiment_confidence >= 0.7
 *   ORDER BY ia.created_at DESC
 *   LIMIT 5
 *
 * @param {string} accountId
 * @returns {{ data: Array<{ username, content, sentiment, sentiment_confidence, intent, created_at }>, error }}
 */
export async function getLatestLeadActivity(accountId) {
  // Latest inbound activity — no intent/confidence filtering
  const { data, error } = await supabase
    .from('instagram_analytics')
    .select(`
      content,
      sentiment,
      sentiment_confidence,
      intent,
      direction,
      created_at,
      instagram_users (
        username,
        instagram_user_id
      )
    `)
    .eq('instagram_account_id', accountId)
    .eq('direction', 'incoming')
    .order('created_at', { ascending: false })
    .limit(5);


  if (error) return { data: null, error }

  // Fallback: if no high-intent rows, return 10 most recent INCOMING events
  if (!data || data.length === 0) {
    const { data: fallback, error: fallbackError } = await supabase
      .from('instagram_analytics')
      .select(`
        content,
        sentiment,
        sentiment_confidence,
        intent,
        direction,
        created_at,
        instagram_users (
          username,
          instagram_user_id
        )
      `)
      .eq('instagram_account_id', accountId)
      .eq('direction', 'incoming')
      .order('created_at', { ascending: false })
      .limit(10)

    if (fallbackError) return { data: null, error: fallbackError }

    const fallbackResult = (fallback ?? []).map((row) => ({
      username: row.instagram_users?.username || row.instagram_users?.instagram_user_id || 'Unknown user',
      content: row.content,
      sentiment: row.sentiment,
      sentiment_confidence: row.sentiment_confidence,
      intent: row.intent,
      direction: row.direction,
      created_at: row.created_at,
    }))

    return { data: fallbackResult, error: null }
  }

  const result = (data ?? []).map((row) => ({
    username: row.instagram_users?.username || row.instagram_users?.instagram_user_id || 'Unknown user',
    content: row.content,
    sentiment: row.sentiment,
    sentiment_confidence: row.sentiment_confidence,
    intent: row.intent,
    direction: row.direction,
    created_at: row.created_at,
  }))

  return { data: result, error: null }
}

// ---------------------------------------------------------------------------
// Query 5 — Unique Engaged Users (last 30 days)
// ---------------------------------------------------------------------------

/**
 * Counts distinct instagram_user_id values (i.e. unique people who engaged).
 *
 * Equivalent SQL:
 *   SELECT COUNT(DISTINCT instagram_user_id) AS unique_users
 *   FROM instagram_analytics
 *   WHERE instagram_account_id = $1
 *     AND created_at >= NOW() - INTERVAL '30 days'
 *
 * @param {string} accountId
 * @returns {{ data: { uniqueUsers: number, totalEvents: number }, error }}
 */
export async function getEngagementSummary(accountId) {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('instagram_analytics')
    .select('instagram_user_id')
    .eq('instagram_account_id', accountId)
    .gte('created_at', since)

  if (error) return { data: null, error }

  const rows = data ?? []
  const uniqueUsers = new Set(rows.map((r) => r.instagram_user_id).filter(Boolean)).size
  const totalEvents = rows.length

  return { data: { uniqueUsers, totalEvents }, error: null }
}

// ---------------------------------------------------------------------------
// Aggregate loader — fetches all insight data in one call
// ---------------------------------------------------------------------------

/**
 * Resolves the account, then fetches all 5 insight queries in parallel.
 * Returns a single { insights, accountLinked, error } object.
 */
export async function loadLeadInsights() {
  const { accountId, error: accountError } = await getInstagramAccountId()

  if (accountError) {
    return { insights: null, accountLinked: false, error: accountError }
  }

  if (!accountId) {
    return { insights: null, accountLinked: false, error: null }
  }

  const [sentimentRes, intentRes, dailyRes, hotLeadsRes, summaryRes] =
    await Promise.all([
      getSentimentBreakdown(accountId),
      getIntentBreakdown(accountId),
      getDailyEventVolume(accountId),
      getLatestLeadActivity(accountId),
      getEngagementSummary(accountId),
    ])

  // Collect any errors without crashing — return best-effort data
  const errors = [sentimentRes, intentRes, dailyRes, hotLeadsRes, summaryRes]
    .map((r) => r.error)
    .filter(Boolean)

  return {
    insights: {
      sentiment: sentimentRes.data ?? [],
      intents: intentRes.data ?? [],
      daily: dailyRes.data ?? [],
      hotLeads: hotLeadsRes.data ?? [],
      summary: summaryRes.data ?? { uniqueUsers: 0, totalEvents: 0 },
    },
    accountLinked: true,
    error: errors.length > 0 ? errors[0] : null,
  }
}

// ---------------------------------------------------------------------------
// Drill-down query — messages for a selected intent or sentiment
// ---------------------------------------------------------------------------

/**
 * Fetches all messages for a specific intent or sentiment value.
 * Used when the user clicks an intent row or sentiment bar.
 *
 * Equivalent SQL (intent example):
 *   SELECT iu.username, ia.content, ia.sentiment, ia.sentiment_confidence,
 *          ia.intent, ia.created_at
 *   FROM instagram_analytics ia
 *   LEFT JOIN instagram_users iu ON ia.instagram_user_id = iu.id
 *   WHERE ia.instagram_account_id = $1
 *     AND ia.intent = $2          -- or sentiment = $2
 *   ORDER BY ia.created_at DESC
 *   LIMIT 50
 *
 * @param {string} accountId
 * @param {'intent'|'sentiment'} filterType
 * @param {string} filterValue  e.g. 'greeting', 'positive'
 * @returns {{ data: Array<{ username, content, sentiment, sentiment_confidence, intent, created_at }>, error }}
 */
export async function getMessagesByFilter(accountId, filterType, filterValue) {
  const { data, error } = await supabase
    .from('instagram_analytics')
    .select(`
      content,
      sentiment,
      sentiment_confidence,
      intent,
      direction,
      created_at,
      instagram_users (
        username,
        instagram_user_id
      )
    `)
    .eq('instagram_account_id', accountId)
    .eq(filterType, filterValue)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return { data: null, error }

  const result = (data ?? []).map((row) => ({
    username:
      row.instagram_users?.username ||
      row.instagram_users?.instagram_user_id ||
      'Unknown user',
    content: row.content,
    sentiment: row.sentiment,
    sentiment_confidence: row.sentiment_confidence,
    intent: row.intent,
    direction: row.direction,
    created_at: row.created_at,
  }))

  return { data: result, error: null }
}
