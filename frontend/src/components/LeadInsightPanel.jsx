import { useEffect, useRef, useState } from 'react'
import {
  loadLeadInsights,
  getLatestLeadActivity,
  getInstagramAccountId,
  getMessagesByFilter,
} from '../services/leadInsightService'
import { supabase } from '../services/supabaseClient'
import BrandHealthCard from './BrandHealthCard'

const KNOWN_ACCOUNT_ID = 'af3ee901-6afb-40f6-bbd4-8999b2183469'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function sentimentColor(s) {
  if (s === 'positive') return { bar: '#10b981', text: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', ring: 'ring-emerald-200' }
  if (s === 'negative') return { bar: '#f43f5e', text: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100', ring: 'ring-rose-200' }
  return { bar: '#94a3b8', text: 'text-slate-500', bg: 'bg-slate-50', border: 'border-slate-200', ring: 'ring-slate-200' }
}

const INTENT_LABELS = {
  purchase_intent: 'Purchase Intent',
  pricing: 'Pricing Inquiry',
  availability: 'Availability',
  inquiry: 'General Inquiry',
  product_question: 'Product Question',
  support: 'Support',
  complaint: 'Complaint',
  feedback: 'Feedback',
  greeting: 'Greeting',
  other: 'Other',
}

function intentAccent(intent) {
  const map = {
    purchase_intent: '#7c3aed',
    pricing: '#6366f1',
    availability: '#0ea5e9',
    inquiry: '#64748b',
    product_question: '#f59e0b',
    support: '#06b6d4',
    complaint: '#f43f5e',
    feedback: '#10b981',
    greeting: '#a78bfa',
    other: '#94a3b8',
  }
  return map[intent] || '#94a3b8'
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-slate-100 ${className}`} />
}

// ---------------------------------------------------------------------------
// Brand Health Score — computed from analytics data
// ---------------------------------------------------------------------------

function computeBrandHealthScore(sentiment, intents, summary) {
  const total = sentiment.reduce((s, r) => s + r.count, 0)
  if (total === 0) return null

  const positive = sentiment.find((s) => s.sentiment === 'positive')?.count ?? 0
  const negative = sentiment.find((s) => s.sentiment === 'negative')?.count ?? 0
  const neutral = sentiment.find((s) => s.sentiment === 'neutral')?.count ?? 0

  // Complaint penalty
  const complaints = intents.find((i) => i.intent === 'complaint')?.count ?? 0
  const complaintPenalty = total > 0 ? (complaints / total) * 20 : 0

  // Positive ratio drives majority of score (0-70 points)
  const positiveScore = total > 0 ? (positive / total) * 70 : 0
  // Neutral contributes neutrally (0-15 points)
  const neutralScore = total > 0 ? (neutral / total) * 15 : 0
  // Engagement bonus (0-15 points) based on unique users up to 100
  const engagementScore = Math.min((summary?.uniqueUsers ?? 0) / 100, 1) * 15

  const raw = positiveScore + neutralScore + engagementScore - complaintPenalty
  return Math.round(Math.min(Math.max(raw, 0), 100))
}

// ---------------------------------------------------------------------------
// Drill-down message list (shared by intent + sentiment clicks)
// ---------------------------------------------------------------------------

function DrilldownPanel({ filterType, filterValue, label, onClose }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    getMessagesByFilter(KNOWN_ACCOUNT_ID, filterType, filterValue).then(
      ({ data, error: fetchError }) => {
        if (!active) return
        setMessages(data ?? [])
        setError(fetchError)
        setLoading(false)
      }
    )

    return () => { active = false }
  }, [filterType, filterValue])

  const accentColor = filterType === 'intent'
    ? intentAccent(filterValue)
    : sentimentColor(filterValue).bar

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-3"
        style={{ background: `${accentColor}15`, borderBottom: `1px solid ${accentColor}30` }}
      >
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full" style={{ background: accentColor }} />
          <p className="text-sm font-semibold text-slate-800">
            Messages — {label}
          </p>
          {!loading && (
            <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-sm">
              {messages.length}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-white hover:text-slate-700"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Message list */}
      <div className="max-h-80 overflow-y-auto p-3 space-y-2">
        {loading && [1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}

        {!loading && error && (
          <p className="py-4 text-center text-xs text-rose-500">
            Failed to load messages: {error.message}
          </p>
        )}

        {!loading && !error && messages.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-400 italic">
            No messages found for this filter.
          </p>
        )}

        {!loading && messages.map((msg, i) => {
          const { text: sentText, bg: sentBg } = sentimentColor(msg.sentiment)
          const confPct = Math.round((msg.sentiment_confidence ?? 0) * 100)
          return (
            <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 hover:bg-white transition">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-xs font-bold text-violet-600">
                    {(msg.username || '?').charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold text-slate-700">@{msg.username}</span>
                  {msg.direction === 'incoming' && (
                    <span className="flex items-center gap-0.5 rounded-full bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-500">
                      ↑ in
                    </span>
                  )}
                </div>
                <span className="shrink-0 text-xs text-slate-400">{timeAgo(msg.created_at)}</span>
              </div>
              <p className="text-xs leading-5 text-slate-600">{msg.content || 'No content'}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {msg.sentiment && (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${sentBg} ${sentText}`}>
                    {msg.sentiment}
                  </span>
                )}
                {msg.intent && msg.intent !== filterValue && (
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
                    style={{ background: intentAccent(msg.intent) }}
                  >
                    {INTENT_LABELS[msg.intent] || msg.intent}
                  </span>
                )}
                {confPct > 0 && (
                  <span className="text-xs text-slate-400">{confPct}% conf.</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: Stat Row
// ---------------------------------------------------------------------------

function StatRow({ summary, sentiment, hotLeads, loading }) {
  const positiveCount = sentiment.find((s) => s.sentiment === 'positive')?.count ?? 0
  const total = sentiment.reduce((sum, s) => sum + s.count, 0)
  const positivePct = total > 0 ? Math.round((positiveCount / total) * 100) : 0

  const stats = [
    {
      label: 'Total Events',
      value: loading ? null : (summary?.totalEvents ?? 0),
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 19V5" /><path d="M4 19h16" /><path d="M7 16v-5M12 16V8M17 16V5" />
        </svg>
      ),
      accent: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Unique Users',
      value: loading ? null : (summary?.uniqueUsers ?? 0),
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="9" cy="7" r="4" /><path d="M3 21v-2a6 6 0 0 1 12 0v2" />
          <path d="M16 3.5a4 4 0 0 1 0 7.75" /><path d="M21 21v-2a6 6 0 0 0-4-5.65" />
        </svg>
      ),
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Positive Sentiment',
      value: loading ? null : `${positivePct}%`,
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
      ),
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Incoming Leads',
      value: loading ? null : (hotLeads?.length ?? 0),
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      ),
      accent: 'bg-amber-50 text-amber-600',
    },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.accent}`}>
            {s.icon}
          </div>
          <p className="mt-3 text-xs text-slate-500">{s.label}</p>
          {loading ? (
            <Skeleton className="mt-1.5 h-7 w-16" />
          ) : (
            <p className="mt-1 text-2xl font-bold text-slate-900">{s.value}</p>
          )}
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: Sentiment Distribution (clickable)
// ---------------------------------------------------------------------------

function SentimentBar({ sentiment, loading, selectedSentiment, onSelectSentiment }) {
  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-full" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
      </div>
    )
  }

  const total = sentiment.reduce((s, r) => s + r.count, 0)
  if (total === 0) {
    return <p className="text-sm text-slate-400 italic">No sentiment data yet.</p>
  }

  const bars = ['positive', 'neutral', 'negative'].map((s) => {
    const found = sentiment.find((r) => r.sentiment === s)
    return { sentiment: s, count: found?.count ?? 0 }
  })

  return (
    <div className="space-y-3">
      {/* Stacked bar */}
      <div className="flex h-7 w-full overflow-hidden rounded-full">
        {bars.map(({ sentiment: s, count }) => {
          const pct = total > 0 ? (count / total) * 100 : 0
          if (pct === 0) return null
          const { bar } = sentimentColor(s)
          return (
            <div
              key={s}
              title={`${s}: ${count} (${Math.round(pct)}%)`}
              onClick={() => onSelectSentiment(s)}
              style={{ width: `${pct}%`, background: bar, transition: 'width 600ms ease', cursor: 'pointer' }}
            />
          )
        })}
      </div>

      {/* Clickable legend rows */}
      {bars.map(({ sentiment: s, count }) => {
        const pct = total > 0 ? Math.round((count / total) * 100) : 0
        const { bar, text, bg, border, ring } = sentimentColor(s)
        const isSelected = selectedSentiment === s
        return (
          <button
            key={s}
            type="button"
            onClick={() => onSelectSentiment(s)}
            className={`w-full flex items-center justify-between rounded-xl border px-4 py-2.5 text-left transition
              ${isSelected
                ? `${border} ring-2 ${ring} shadow-sm scale-[1.01]`
                : `${border} ${bg} hover:ring-1 ${ring} hover:shadow-sm`
              } ${bg}`}
          >
            <div className="flex items-center gap-2.5">
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: bar }} />
              <span className={`text-sm font-medium capitalize ${text}`}>{s}</span>
              {isSelected && (
                <span className="rounded-full bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-500 shadow-sm">
                  Click to close ↑
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/60">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: bar }} />
              </div>
              <span className="w-8 text-right text-xs font-semibold text-slate-700">{count}</span>
              <span className="w-10 text-right text-xs text-slate-400">{pct}%</span>
            </div>
          </button>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: Top Intents (clickable)
// ---------------------------------------------------------------------------

function IntentList({ intents, loading, selectedIntent, onSelectIntent }) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
      </div>
    )
  }

  if (!intents || intents.length === 0) {
    return <p className="text-sm text-slate-400 italic">No intent data yet.</p>
  }

  const maxCount = intents[0]?.count || 1

  return (
    <div className="space-y-2">
      {intents.slice(0, 7).map(({ intent, count }, idx) => {
        const pct = Math.round((count / maxCount) * 100)
        const accent = intentAccent(intent)
        const isSelected = selectedIntent === intent

        return (
          <button
            key={intent}
            type="button"
            onClick={() => onSelectIntent(intent)}
            className={`w-full flex items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition
              ${isSelected
                ? 'border-violet-200 bg-violet-50 shadow-sm ring-2 ring-violet-100 scale-[1.01]'
                : 'border-slate-100 bg-slate-50/70 hover:border-slate-200 hover:bg-white hover:shadow-sm'
              }`}
          >
            <span className="w-5 text-center text-xs font-bold text-slate-300">
              {idx + 1}
            </span>

            <span className="flex-1 text-sm font-medium text-slate-700">
              {INTENT_LABELS[intent] || intent}
            </span>

            {isSelected && (
              <span className="text-xs text-slate-400">close ↑</span>
            )}

            <div className="w-24 overflow-hidden rounded-full bg-slate-200" style={{ height: 5 }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: accent }}
              />
            </div>

            <span
              className="min-w-[28px] rounded-full px-2 py-0.5 text-center text-xs font-semibold text-white"
              style={{ background: accent }}
            >
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: Recent Lead Activity Feed (realtime, incoming only)
// ---------------------------------------------------------------------------

function RecentLeadFeed({ hotLeads, loading, newActivity }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
      </div>
    )
  }

  if (!hotLeads || hotLeads.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-600">No incoming leads yet</p>
        <p className="mt-1 text-xs text-slate-400">Incoming DMs and comments will appear here in real-time.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {newActivity && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          New incoming activity — feed updated
        </div>
      )}

      {hotLeads.map((lead, i) => {
        const { text: sentText, bg: sentBg } = sentimentColor(lead.sentiment)
        const confPct = Math.round((lead.sentiment_confidence ?? 0) * 100)
        const accent = intentAccent(lead.intent)
        const isNew = i === 0 && newActivity

        return (
          <div
            key={`${lead.created_at}-${i}`}
            className={`group flex items-start gap-3 rounded-2xl border p-4 shadow-sm transition hover:shadow-md ${
              isNew ? 'border-violet-200 bg-violet-50/40' : 'border-slate-100 bg-white hover:border-violet-200'
            }`}
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-sm font-bold text-violet-600">
              {(lead.username || '?').charAt(0).toUpperCase()}
              {isNew && (
                <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-slate-900">@{lead.username}</p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 19V5M5 12l7-7 7 7" />
                    </svg>
                    in
                  </span>
                  <span className="text-xs text-slate-400">{timeAgo(lead.created_at)}</span>
                </div>
              </div>

              <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                {lead.content || 'No message content'}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                {lead.intent && (
                  <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ background: accent }}>
                    {INTENT_LABELS[lead.intent] || lead.intent}
                  </span>
                )}
                {lead.sentiment && (
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${sentBg} ${sentText}`}>
                    {lead.sentiment}
                  </span>
                )}
                {confPct > 0 && (
                  <span className="text-xs text-slate-400">{confPct}% confidence</span>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main panel
// ---------------------------------------------------------------------------

export default function LeadInsightPanel() {
  const [loading, setLoading] = useState(true)
  const [accountLinked, setAccountLinked] = useState(true)
  const [insights, setInsights] = useState(null)
  const [error, setError] = useState(null)
  const [newActivity, setNewActivity] = useState(false)
  const newActivityTimerRef = useRef(null)

  // Drill-down state — { type: 'intent'|'sentiment', value: string } | null
  const [drillFilter, setDrillFilter] = useState(null)

  // ── Initial full load ─────────────────────────────────────────────────────
  useEffect(() => {
    let active = true
    const fetchAll = async () => {
      setLoading(true)
      setError(null)
      const { insights: data, accountLinked: linked, error: fetchError } =
        await loadLeadInsights()
      if (!active) return
      setAccountLinked(linked)
      setInsights(data)
      setError(fetchError)
      setLoading(false)
    }
    fetchAll()
    return () => { active = false }
  }, [])

  // ── Drill-down toggle handler ─────────────────────────────────────────────
  const handleDrill = (type, value) => {
    setDrillFilter((prev) =>
      prev?.type === type && prev?.value === value ? null : { type, value }
    )
  }

  // ── Supabase Realtime subscription ───────────────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel('lead-insight-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'instagram_analytics',
          filter: `instagram_account_id=eq.${KNOWN_ACCOUNT_ID}`,
        },
        async (payload) => {
          if (payload.new?.direction && payload.new.direction !== 'incoming') return

          const { data: freshLeads } = await getLatestLeadActivity(
            payload.new.instagram_account_id
          )
          if (freshLeads) {
            setInsights((prev) => ({ ...prev, hotLeads: freshLeads }))
            setNewActivity(true)
            clearTimeout(newActivityTimerRef.current)
            newActivityTimerRef.current = setTimeout(() => setNewActivity(false), 4000)
          }
        }
      )
      .subscribe()

    return () => {
      clearTimeout(newActivityTimerRef.current)
      supabase.removeChannel(channel)
    }
  }, [])

  // ── No Instagram account linked ──────────────────────────────────────────
  if (!loading && !accountLinked) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">✦</div>
            <div>
              <h3 className="font-semibold text-slate-900">Lead Insight</h3>
              <p className="text-xs text-slate-500">Instagram analytics · Last 30 days</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-slate-700">Instagram account not connected</p>
          <p className="max-w-sm text-xs leading-5 text-slate-400">
            Connect your Instagram account in Settings to start seeing real-time lead insights.
          </p>
        </div>
      </div>
    )
  }

  // ── Main Panel ────────────────────────────────────────────────────────────
  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">✦</div>
          <div>
            <h3 className="font-semibold text-slate-900">Lead Insight</h3>
            <p className="text-xs text-slate-500">Instagram analytics · Last 30 days</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Live
        </span>
      </div>

      <div className="space-y-6 p-6 sm:p-7">

        {error && !loading && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs font-medium text-amber-700">⚠ Some data could not be loaded: {error.message}</p>
          </div>
        )}

        {/* Brand Health Score — computed from real analytics */}
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-700">Brand Health Score</h4>
          <BrandHealthCard
            score={computeBrandHealthScore(
              insights?.sentiment ?? [],
              insights?.intents ?? [],
              insights?.summary
            )}
            summary={insights?.summary}
            loading={loading}
          />
        </div>

        {/* Stat row */}
        <StatRow
          summary={insights?.summary}
          sentiment={insights?.sentiment ?? []}
          hotLeads={insights?.hotLeads ?? []}
          loading={loading}
        />

        {/* Two-column: sentiment + intents */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Sentiment distribution — clickable */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-700">Sentiment Distribution</h4>
              <span className="text-xs text-slate-400">Click to explore</span>
            </div>
            <SentimentBar
              sentiment={insights?.sentiment ?? []}
              loading={loading}
              selectedSentiment={drillFilter?.type === 'sentiment' ? drillFilter.value : null}
              onSelectSentiment={(val) => handleDrill('sentiment', val)}
            />
            {drillFilter?.type === 'sentiment' && (
              <DrilldownPanel
                filterType="sentiment"
                filterValue={drillFilter.value}
                label={drillFilter.value.charAt(0).toUpperCase() + drillFilter.value.slice(1)}
                onClose={() => setDrillFilter(null)}
              />
            )}
          </div>

          {/* Top intents — clickable */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-700">Top User Intents</h4>
              <span className="text-xs text-slate-400">Click to explore</span>
            </div>
            <IntentList
              intents={insights?.intents ?? []}
              loading={loading}
              selectedIntent={drillFilter?.type === 'intent' ? drillFilter.value : null}
              onSelectIntent={(val) => handleDrill('intent', val)}
            />
            {drillFilter?.type === 'intent' && (
              <DrilldownPanel
                filterType="intent"
                filterValue={drillFilter.value}
                label={INTENT_LABELS[drillFilter.value] || drillFilter.value}
                onClose={() => setDrillFilter(null)}
              />
            )}
          </div>

        </div>

        {/* Recent Lead Activity — incoming only, realtime */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-slate-700">Recent Lead Activity</h4>
              <span className="flex items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
                Incoming only
              </span>
            </div>
            <span className="text-xs text-slate-400">Updates in real-time</span>
          </div>
          <RecentLeadFeed
            hotLeads={insights?.hotLeads ?? []}
            loading={loading}
            newActivity={newActivity}
          />
        </div>

      </div>
    </div>
  )
}
