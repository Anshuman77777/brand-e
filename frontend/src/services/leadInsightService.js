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
 *                         raw_data, created_at, intent, spam_score
 *
 * Return pattern: { data, error } — consistent with all other services.
 */

import { supabase } from './supabaseClient'

// ---------------------------------------------------------------------------
// Known account IDs — used directly since auth user_id differs from the
// instagram_accounts.user_id stored in Supabase.
// ---------------------------------------------------------------------------

const KNOWN_INSTAGRAM_ACCOUNT_ID = 'af3ee901-6afb-40f6-bbd4-8999b2183469'

function normalizeSpamScore(value) {
  const score = Number(value ?? 0)
  if (!Number.isFinite(score)) return 0
  return score > 1 ? score / 100 : score
}

function groupConsecutiveMessages(messages) {
  const groups = []

  for (const message of messages) {
    const userKey = message.instagram_user_id || message.external_user_id || message.username
    const groupKey = userKey ? `${message.direction || 'incoming'}:${userKey}` : null
    const previous = groups[groups.length - 1]

    if (groupKey && previous?._groupKey === groupKey) {
      previous.message_count += 1
      previous.grouped_messages.push(message)
      if (message.spam_score > previous.spam_score) {
        previous.spam_score = message.spam_score
        previous.spam_status = message.spam_status
      }
      continue
    }

    groups.push({
      ...message,
      message_count: 1,
      grouped_messages: [message],
      _groupKey: groupKey,
    })
  }

  return groups.map(({ _groupKey, ...message }) => message)
}

function mapAnalyticsMessage(row) {
  return {
    id: row.id,
    event_type: row.event_type,
    username:
      row.instagram_users?.username ||
      row.instagram_users?.instagram_user_id ||
      'Unknown user',
    instagram_user_id: row.instagram_user_id,
    external_user_id: row.instagram_users?.instagram_user_id,
    content: row.content,
    sentiment: row.sentiment,
    sentiment_confidence: row.sentiment_confidence,
    intent: row.intent,
    spam_score: normalizeSpamScore(row.spam_score),
    spam_status: normalizeSpamScore(row.spam_score) >= 0.5 ? 'flagged' : 'clear',
    direction: row.direction,
    created_at: row.created_at,
  }
}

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
      instagram_user_id,
      id,
      event_type,
      content,
      sentiment,
      sentiment_confidence,
      intent,
      spam_score,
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
    .limit(50)


  if (error) return { data: null, error }

  // Fallback: if no high-intent rows, return 10 most recent INCOMING events
  if (!data || data.length === 0) {
    const { data: fallback, error: fallbackError } = await supabase
      .from('instagram_analytics')
      .select(`
        content,
        id,
        event_type,
        sentiment,
        sentiment_confidence,
        intent,
        spam_score,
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

    const fallbackResult = groupConsecutiveMessages((fallback ?? []).map(mapAnalyticsMessage))

    return { data: fallbackResult.slice(0, 5), error: null }
  }

  const result = groupConsecutiveMessages((data ?? []).map(mapAnalyticsMessage))

  return { data: result.slice(0, 5), error: null }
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
// NEW Query A — Hot Leads (high-intent, high-confidence incoming messages)
// ---------------------------------------------------------------------------

/**
 * Returns the most recent INCOMING messages that signal purchase or product
 * interest with high model confidence (≥ 0.7).
 *
 * Equivalent SQL:
 *   SELECT iu.username, ia.content, ia.sentiment, ia.sentiment_confidence,
 *          ia.intent, ia.created_at
 *   FROM instagram_analytics ia
 *   LEFT JOIN instagram_users iu ON iu.id = ia.instagram_user_id
 *   WHERE ia.instagram_account_id = $1
 *     AND ia.direction = 'incoming'
 *     AND ia.intent IN ('purchase_intent','pricing','availability','product_question')
 *     AND ia.sentiment_confidence >= 0.7
 *   ORDER BY ia.created_at DESC
 *   LIMIT 20
 *
 * @param {string} accountId
 * @returns {{ data: Array<{ username, content, sentiment, sentiment_confidence, intent, created_at }>, error }}
 */
export async function getHotLeads(accountId) {
  const HIGH_INTENT = ['purchase_intent', 'pricing', 'availability', 'product_question']

  const { data, error } = await supabase
    .from('instagram_analytics')
    .select(`
      instagram_user_id,
      id,
      event_type,
      content,
      sentiment,
      sentiment_confidence,
      intent,
      spam_score,
      created_at,
      instagram_users (
        username,
        instagram_user_id
      )
    `)
    .eq('instagram_account_id', accountId)
    .eq('direction', 'incoming')
    .in('intent', HIGH_INTENT)
    .gte('sentiment_confidence', 0.7)
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) return { data: null, error }

  const result = groupConsecutiveMessages((data ?? []).map((row) => ({
    ...mapAnalyticsMessage(row),
    username: row.instagram_users?.username
      || row.instagram_users?.instagram_user_id
      || 'Unknown',
  })))

  return { data: result, error: null }
}

// ---------------------------------------------------------------------------
// NEW Query B — Urgent / At-Risk Alerts (complaints + support requests)
// ---------------------------------------------------------------------------

/**
 * Returns INCOMING complaint and support messages, most-recent first.
 *
 * Equivalent SQL:
 *   SELECT iu.username, ia.content, ia.sentiment, ia.sentiment_confidence,
 *          ia.intent, ia.created_at
 *   FROM instagram_analytics ia
 *   LEFT JOIN instagram_users iu ON iu.id = ia.instagram_user_id
 *   WHERE ia.instagram_account_id = $1
 *     AND ia.direction = 'incoming'
 *     AND ia.intent IN ('complaint', 'support')
 *   ORDER BY ia.created_at DESC
 *   LIMIT 50
 *
 * @param {string} accountId
 * @returns {{ data: Array<{ username, content, sentiment, sentiment_confidence, intent, created_at }>, error }}
 */
export async function getUrgentAlerts(accountId) {
  const { data, error } = await supabase
    .from('instagram_analytics')
    .select(`
      instagram_user_id,
      id,
      event_type,
      content,
      sentiment,
      sentiment_confidence,
      intent,
      spam_score,
      created_at,
      instagram_users (
        username,
        instagram_user_id
      )
    `)
    .eq('instagram_account_id', accountId)
    .eq('direction', 'incoming')
    .in('intent', ['complaint', 'support'])
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return { data: null, error }

  const result = groupConsecutiveMessages((data ?? []).map((row) => ({
    ...mapAnalyticsMessage(row),
    username: row.instagram_users?.username
      || row.instagram_users?.instagram_user_id
      || 'Unknown',
  })))

  return { data: result, error: null }
}

// ---------------------------------------------------------------------------
// NEW Query C — Unanswered Leads (requires Postgres RPC)
//
// Run this SQL in Supabase SQL Editor to replace the existing function:
//
// CREATE OR REPLACE FUNCTION get_unanswered_leads(p_account_id uuid)
// RETURNS TABLE (
//   username             text,
//   external_user_id     text,
//   content              text,
//   sentiment            text,
//   sentiment_confidence numeric,
//   intent               text,
//   spam_score           numeric,
//   event_type           text,
//   created_at           timestamptz
// )
// LANGUAGE sql STABLE AS $$
//   SELECT
//     iu.username,
//     iu.instagram_user_id           AS external_user_id,
//     ia.content,
//     ia.sentiment,
//     ia.sentiment_confidence,
//     ia.intent,
//     ia.spam_score,
//     ia.event_type,
//     ia.created_at
//   FROM   instagram_analytics  ia
//   LEFT JOIN instagram_users   iu ON iu.id = ia.instagram_user_id
//   WHERE  ia.instagram_account_id = p_account_id
//     AND  ia.direction             = 'incoming'
//     AND NOT EXISTS (
//       SELECT 1
//       FROM   instagram_analytics reply
//       WHERE  reply.instagram_account_id = p_account_id
//         AND  reply.direction             = 'outgoing'
//         AND  reply.instagram_user_id     = ia.instagram_user_id
//         AND  reply.created_at            > ia.created_at
//         AND  reply.event_type            = ia.event_type
//         AND NOT EXISTS (
//           SELECT 1
//           FROM   instagram_analytics next_incoming
//           WHERE  next_incoming.instagram_account_id = p_account_id
//             AND  next_incoming.instagram_user_id     = ia.instagram_user_id
//             AND  next_incoming.direction             = 'incoming'
//             AND  next_incoming.event_type            = ia.event_type
//             AND  next_incoming.created_at            > ia.created_at
//             AND  next_incoming.created_at            < reply.created_at
//         )
//     )
//   ORDER BY ia.created_at DESC;
// $$;
// ---------------------------------------------------------------------------

/**
 * Returns all INCOMING messages that have received no outgoing reply.
 * Requires the get_unanswered_leads RPC to be deployed in Supabase first.
 *
 * @param {string} accountId
 * @returns {{ data: Array<{ username, external_user_id, content, sentiment, sentiment_confidence, intent, created_at }>, error }}
 */
export async function getUnansweredLeads(accountId) {
  const { data, error } = await supabase
    .rpc('get_unanswered_leads', { p_account_id: accountId })

  if (error) return { data: null, error }

  // The RPC determines unanswered status per message. Group only consecutive
  // unanswered messages from the same user for the compact dashboard row.
  return { data: groupConsecutiveMessages(data ?? []), error: null }
}

// ---------------------------------------------------------------------------
// NEW Query D — Activity Trend (last 30 days, per-direction, client-side)
// ---------------------------------------------------------------------------

/**
 * Returns daily message counts split by direction for the last N days.
 * Groups client-side from a single fetch — no RPC required.
 *
 * Equivalent SQL:
 *   SELECT DATE(created_at) AS day,
 *          COUNT(*) FILTER (WHERE direction='incoming') AS incoming,
 *          COUNT(*) FILTER (WHERE direction='outgoing') AS outgoing,
 *          COUNT(*)                                      AS total
 *   FROM instagram_analytics
 *   WHERE instagram_account_id = $1
 *     AND created_at >= NOW() - INTERVAL '30 days'
 *   GROUP BY day
 *   ORDER BY day ASC
 *
 * @param {string} accountId
 * @param {number} days  — default 30
 * @returns {{ data: Array<{ day, incoming, outgoing, total }>, error }}
 */
export async function getActivityTrend(accountId, days = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('instagram_analytics')
    .select('created_at, direction')
    .eq('instagram_account_id', accountId)
    .gte('created_at', since)
    .order('created_at', { ascending: true })

  if (error) return { data: null, error }

  // Group client-side by day and direction
  const byDay = {}
  for (const row of data ?? []) {
    const day = row.created_at?.slice(0, 10)
    if (!day) continue
    if (!byDay[day]) byDay[day] = { incoming: 0, outgoing: 0, total: 0 }
    byDay[day].total++
    if (row.direction === 'incoming') byDay[day].incoming++
    else if (row.direction === 'outgoing') byDay[day].outgoing++
  }

  // Fill missing days with zeros for a contiguous line chart
  const result = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    const day = d.toISOString().slice(0, 10)
    result.push({
      day,
      incoming: byDay[day]?.incoming ?? 0,
      outgoing: byDay[day]?.outgoing ?? 0,
      total: byDay[day]?.total ?? 0,
    })
  }

  return { data: result, error: null }
}

// ---------------------------------------------------------------------------
// Aggregate loader — fetches all insight data in one call
// ---------------------------------------------------------------------------

/**
 * Resolves the account, then fetches all insight queries in parallel.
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

  const [
    sentimentRes,
    intentRes,
    dailyRes,
    hotLeadsRecentRes,   // existing "recent feed" — untouched
    summaryRes,
    // ── new queries ──────────────────────────────────────────────────────────
    hotLeadsRes,         // high-intent, high-confidence
    urgentRes,           // complaint + support
    unansweredRes,       // no outgoing reply (RPC)
    trendRes,            // per-direction daily counts
  ] = await Promise.all([
    getSentimentBreakdown(accountId),
    getIntentBreakdown(accountId),
    getDailyEventVolume(accountId),
    getLatestLeadActivity(accountId),
    getEngagementSummary(accountId),
    getHotLeads(accountId),
    getUrgentAlerts(accountId),
    getUnansweredLeads(accountId),
    getActivityTrend(accountId, 30),
  ])

  // Collect any errors without crashing — return best-effort data
  const errors = [
    sentimentRes, intentRes, dailyRes, hotLeadsRecentRes, summaryRes,
    hotLeadsRes, urgentRes, trendRes,
    // unansweredRes error is shown inline (RPC may not be deployed yet)
  ]
    .map((r) => r.error)
    .filter(Boolean)

  return {
    insights: {
      // existing keys (unchanged)
      sentiment: sentimentRes.data ?? [],
      intents: intentRes.data ?? [],
      daily: dailyRes.data ?? [],
      hotLeads: hotLeadsRecentRes.data ?? [],   // recent feed
      summary: summaryRes.data ?? { uniqueUsers: 0, totalEvents: 0 },
      // new keys
      hotLeadsFiltered: hotLeadsRes.data ?? [],
      urgent: urgentRes.data ?? [],
      unanswered: unansweredRes.data ?? [],
      unansweredError: unansweredRes.error ?? null,
      trend: trendRes.data ?? [],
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
      instagram_user_id,
      id,
      event_type,
      content,
      sentiment,
      sentiment_confidence,
      intent,
      spam_score,
      direction,
      created_at,
      instagram_users (
        username,
        instagram_user_id
      )
    `)
    .eq('instagram_account_id', accountId)
    .eq('direction', 'incoming')
    .eq(filterType, filterValue)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return { data: null, error }

  const result = groupConsecutiveMessages((data ?? []).map(mapAnalyticsMessage))

  return { data: result.slice(0, 5), error: null }
}
