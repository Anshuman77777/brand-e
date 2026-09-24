import { useEffect, useRef, useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  loadLeadInsights,
  getInstagramAccountId,
  getMessagesByFilter,
} from '../../services/leadInsightService'
import { supabase } from '../../services/supabaseClient'
import BrandHealthCard from './BrandHealthCard'
import MessageCountBadge from './MessageCountBadge'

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

function fmtDay(iso) {
  // "2024-08-15" → "Aug 15"
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-slate-100 ${className}`} />
}

const SPAM_THRESHOLD = 0.7

function EventTypeBadge({ eventType }) {
  const label = eventType === 'comment' ? 'Comment' : eventType === 'dm' ? 'DM' : null
  if (!label) return null

  return (
    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
      {label}
    </span>
  )
}

function SpamReviewControls({ spamScore }) {
  const [reviewStatus, setReviewStatus] = useState(null)
  const score = Number(spamScore ?? 0)

  if (score <= SPAM_THRESHOLD) return null

  if (reviewStatus === 'not-spam') {
    return <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">Marked not spam</span>
  }

  if (reviewStatus === 'blocked') {
    return <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">User blocked</span>
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-600">
        Might be spam · {Math.round(score * 100)}%
      </span>
      <button type="button" onClick={() => setReviewStatus('not-spam')} className="rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-50">
        Not spam
      </button>
      <button type="button" onClick={() => setReviewStatus('blocked')} className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 hover:bg-slate-100">
        Block user
      </button>
    </div>
  )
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
                  <MessageCountBadge count={msg.message_count} messages={msg.grouped_messages} />
                  <EventTypeBadge eventType={msg.event_type} />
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

function StatRow({ summary, sentiment, hotLeads, urgent, unanswered, loading }) {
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
      label: 'Hot Leads',
      value: loading ? null : (hotLeads?.length ?? 0),
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      ),
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Urgent Alerts',
      value: loading ? null : (urgent?.length ?? 0),
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
      accent: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Unanswered',
      value: loading ? null : (unanswered?.length ?? '—'),
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          <path d="M9 10h.01M15 10h.01M12 10h.01" />
        </svg>
      ),
      accent: 'bg-orange-50 text-orange-600',
    },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
// Section: Activity Trend Line Chart (Recharts)
// ---------------------------------------------------------------------------

function ActivityTrendChart({ trend, loading }) {
  if (loading) {
    return <Skeleton className="h-48 w-full" />
  }

  const chartData = (trend ?? []).map((d) => {
    const incoming = Number(d.incoming ?? 0)
    const outgoing = Number(d.outgoing ?? 0)
    const total = Math.max(
      Number(d.total ?? 0),
      Number(d.events ?? 0),
      incoming + outgoing
    )

    return {
      ...d,
      incoming,
      outgoing,
      total: Number.isFinite(total) ? total : 0,
      label: fmtDay(d.day),
    }
  })
  const hasData = chartData.some((d) => d.total > 0)

  if (!hasData) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50">
        <p className="text-sm text-slate-400 italic">No activity data yet.</p>
      </div>
    )
  }

  const maxVal = Math.max(...chartData.map((d) => d.total), 1)
  const visibleTicks = chartData
    .filter((_, index) => index % Math.ceil(chartData.length / 8) === 0 || index === chartData.length - 1)
    .map((d) => d.day)

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center gap-5 px-1">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-5 rounded-full" style={{ background: '#7c3aed' }} />
          <span className="text-xs font-medium text-slate-600">Incoming</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-5 rounded-full" style={{ background: '#06b6d4' }} />
          <span className="text-xs font-medium text-slate-600">Outgoing</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-5 rounded-full" style={{ background: '#e2e8f0' }} />
          <span className="text-xs font-medium text-slate-500">Total</span>
        </div>
      </div>

      <div className="h-[220px] w-full" aria-label="Activity trend chart">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 2, bottom: 12 }}>
            <defs>
              <linearGradient id="trend-grad-in" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="trend-grad-out" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.13" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 3" />
            <XAxis
              dataKey="day"
              ticks={visibleTicks}
              tickFormatter={(value) => fmtDay(value)}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
              tick={{ fill: '#94a3b8', fontSize: 10 }}
            />
            <YAxis
              domain={[0, maxVal]}
              tickLine={false}
              axisLine={false}
              width={30}
              tick={{ fill: '#94a3b8', fontSize: 10 }}
            />
            <Tooltip
              cursor={{ stroke: '#cbd5e1', strokeDasharray: '4 3' }}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
              }}
              formatter={(value, name) => [value, name.charAt(0).toUpperCase() + name.slice(1)]}
              labelFormatter={(label) => fmtDay(label)}
            />

            <Area type="monotone" dataKey="total" stroke="#cbd5e1" fill="#e2e8f0" fillOpacity={0.5} strokeDasharray="5 3" strokeWidth={1.5} />
            <Area type="monotone" dataKey="outgoing" stroke="#06b6d4" fill="url(#trend-grad-out)" strokeWidth={2} />
            <Area type="monotone" dataKey="incoming" stroke="#7c3aed" fill="url(#trend-grad-in)" strokeWidth={2.5} />

            {/* <Line type="monotone" dataKey="total" stroke="#cbd5e1" strokeDasharray="5 3" dot={false} strokeWidth={1.5} />
            <Line type="monotone" dataKey="outgoing" stroke="#06b6d4" strokeWidth={2} dot={{ r: 3, fill: '#06b6d4', stroke: '#fff', strokeWidth: 1.5 }} />
            <Line type="monotone" dataKey="incoming" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 3.5, fill: '#7c3aed', stroke: '#fff', strokeWidth: 1.5 }} /> */}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: Sentiment Distribution (clickable bar chart)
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
// Section: Hot Leads — high-intent, high-confidence incoming
// ---------------------------------------------------------------------------

function HotLeadsSection({ hotLeadsFiltered, loading }) {
  const [expanded, setExpanded] = useState(false)

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
      </div>
    )
  }

  if (!hotLeadsFiltered || hotLeadsFiltered.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-amber-200 bg-amber-50/50 py-10 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-500">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-amber-700">No hot leads right now</p>
        <p className="text-xs text-amber-500/80">High-intent messages with ≥ 70% confidence will appear here.</p>
      </div>
    )
  }

  const visible = expanded ? hotLeadsFiltered : hotLeadsFiltered.slice(0, 4)

  return (
    <div className="space-y-2.5">
      {visible.map((lead, i) => {
        const { text: sentText, bg: sentBg } = sentimentColor(lead.sentiment)
        const confPct = Math.round((lead.sentiment_confidence ?? 0) * 100)
        const accent = intentAccent(lead.intent)

        return (
          <div
            key={`${lead.created_at}-${i}`}
            className="group relative flex items-start gap-3 overflow-visible rounded-2xl border border-amber-100 bg-gradient-to-r from-amber-50/60 to-white p-4 shadow-sm transition hover:shadow-md hover:border-amber-200"
          >
            {/* Hot badge stripe */}
            <div className="absolute left-0 top-0 h-full w-1 rounded-l-2xl bg-gradient-to-b from-amber-400 to-orange-500" />

            {/* Avatar */}
            <div className="relative ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-sm font-bold text-amber-700">
              {(lead.username || '?').charAt(0).toUpperCase()}
              {/* Fire icon overlay */}
              <span className="absolute -right-1 -top-1 text-sm leading-none">🔥</span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-slate-900">@{lead.username}</p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <MessageCountBadge count={lead.message_count} messages={lead.grouped_messages} />
                  <EventTypeBadge eventType={lead.event_type} />
                  {confPct > 0 && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                      {confPct}% conf.
                    </span>
                  )}
                  <span className="text-xs text-slate-400">{timeAgo(lead.created_at)}</span>
                </div>
              </div>

              <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                {lead.content || 'No message content'}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <SpamReviewControls spamScore={lead.spam_score} />
                {lead.intent && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                    style={{ background: accent }}
                  >
                    {INTENT_LABELS[lead.intent] || lead.intent}
                  </span>
                )}
                {lead.sentiment && (
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${sentBg} ${sentText}`}>
                    {lead.sentiment}
                  </span>
                )}
              </div>
            </div>
          </div>
        )
      })}

      {hotLeadsFiltered.length > 4 && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full rounded-xl border border-amber-100 bg-amber-50/50 py-2 text-xs font-semibold text-amber-600 transition hover:bg-amber-100"
        >
          {expanded ? '↑ Show less' : `↓ Show ${hotLeadsFiltered.length - 4} more hot leads`}
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: Urgent / At-Risk Alerts
// ---------------------------------------------------------------------------

function UrgentAlertsSection({ urgent, loading }) {
  const [expanded, setExpanded] = useState(false)

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
      </div>
    )
  }

  if (!urgent || urgent.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-rose-200 bg-rose-50/40 py-10 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-400">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="10" />
          </svg>
        </div>
        <p className="text-sm font-medium text-rose-600">No urgent alerts</p>
        <p className="text-xs text-rose-400/80">Complaints and support requests will appear here.</p>
      </div>
    )
  }

  const visible = expanded ? urgent : urgent.slice(0, 4)

  return (
    <div className="space-y-2.5">
      {visible.map((alert, i) => {
        const confPct = Math.round((alert.sentiment_confidence ?? 0) * 100)
        const isComplaint = alert.intent === 'complaint'
        const accentBg = isComplaint
          ? 'from-rose-50/70 to-white border-rose-100'
          : 'from-cyan-50/60 to-white border-cyan-100'
        const stripeColor = isComplaint
          ? 'bg-gradient-to-b from-rose-400 to-rose-600'
          : 'bg-gradient-to-b from-cyan-400 to-cyan-600'
        const avatarBg = isComplaint ? 'bg-rose-100 text-rose-700' : 'bg-cyan-100 text-cyan-700'
        const badgeBg = isComplaint ? 'bg-rose-100 text-rose-600' : 'bg-cyan-100 text-cyan-600'
        const { text: sentText, bg: sentBg } = sentimentColor(alert.sentiment)

        return (
          <div
            key={`${alert.created_at}-${i}`}
            className={`group relative flex items-start gap-3 overflow-visible rounded-2xl border bg-gradient-to-r p-4 shadow-sm transition hover:shadow-md ${accentBg}`}
          >
            <div className={`absolute left-0 top-0 h-full w-1 rounded-l-2xl ${stripeColor}`} />

            {/* Alert icon */}
            <div className={`relative ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${avatarBg}`}>
              {(alert.username || '?').charAt(0).toUpperCase()}
              <span className="absolute -right-1 -top-1 text-sm leading-none">
                {isComplaint ? '⚠️' : '🆘'}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-slate-900">@{alert.username}</p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <MessageCountBadge count={alert.message_count} messages={alert.grouped_messages} />
                  <EventTypeBadge eventType={alert.event_type} />
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badgeBg}`}>
                    {INTENT_LABELS[alert.intent] || alert.intent}
                  </span>
                  <span className="text-xs text-slate-400">{timeAgo(alert.created_at)}</span>
                </div>
              </div>

              <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                {alert.content || 'No message content'}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <SpamReviewControls spamScore={alert.spam_score} />
                {alert.sentiment && (
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${sentBg} ${sentText}`}>
                    {alert.sentiment}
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

      {urgent.length > 4 && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full rounded-xl border border-rose-100 bg-rose-50/50 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
        >
          {expanded ? '↑ Show less' : `↓ Show ${urgent.length - 4} more alerts`}
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: Unanswered Leads
// ---------------------------------------------------------------------------

function UnansweredLeadsSection({ unanswered, unansweredError, loading }) {
  const [expanded, setExpanded] = useState(false)

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
      </div>
    )
  }

  // RPC not deployed yet
  if (unansweredError) {
    return (
      <div className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/40 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-orange-700">RPC function not deployed</p>
            <p className="mt-0.5 text-xs leading-5 text-orange-500">
              Run <code className="rounded bg-orange-100 px-1 font-mono">get_unanswered_leads</code> in your Supabase SQL Editor to enable this section.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (!unanswered || unanswered.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-10 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="10" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-600">All messages answered! 🎉</p>
        <p className="text-xs text-slate-400">No incoming messages are waiting for a reply.</p>
      </div>
    )
  }

  const visible = expanded ? unanswered : unanswered.slice(0, 5)

  return (
    <div className="space-y-2.5">
      {visible.map((lead, i) => {
        const confPct = Math.round((lead.sentiment_confidence ?? 0) * 100)
        const accent = intentAccent(lead.intent)
        const { text: sentText, bg: sentBg } = sentimentColor(lead.sentiment)

        return (
          <div
            key={`${lead.created_at}-${i}`}
            className="group relative flex items-start gap-3 overflow-visible rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50/50 to-white p-4 shadow-sm transition hover:shadow-md hover:border-orange-200"
          >
            <div className="absolute left-0 top-0 h-full w-1 rounded-l-2xl bg-gradient-to-b from-orange-400 to-amber-500" />

            <div className="relative ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-sm font-bold text-orange-700">
              {(lead.username || lead.external_user_id || '?').charAt(0).toUpperCase()}
              <span className="absolute -right-1 -top-1 text-sm leading-none">💬</span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-slate-900">
                  @{lead.username || lead.external_user_id || 'Unknown'}
                </p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <MessageCountBadge count={lead.message_count} messages={lead.grouped_messages} />
                  <EventTypeBadge eventType={lead.event_type} />
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-600">
                    No reply
                  </span>
                  <span className="text-xs text-slate-400">{timeAgo(lead.created_at)}</span>
                </div>
              </div>

              <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                {lead.content || 'No message content'}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <SpamReviewControls spamScore={lead.spam_score} />
                {lead.intent && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                    style={{ background: accent }}
                  >
                    {INTENT_LABELS[lead.intent] || lead.intent}
                  </span>
                )}
                {lead.sentiment && (
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${sentBg} ${sentText}`}>
                    {lead.sentiment}
                  </span>
                )}
                {confPct > 0 && (
                  <span className="text-xs text-slate-400">{confPct}% conf.</span>
                )}
              </div>
            </div>
          </div>
        )
      })}

      {unanswered.length > 5 && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full rounded-xl border border-orange-100 bg-orange-50/50 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-100"
        >
          {expanded ? '↑ Show less' : `↓ Show ${unanswered.length - 5} more unanswered`}
        </button>
      )}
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
            className={`group flex items-start gap-3 rounded-2xl border p-4 shadow-sm transition hover:shadow-md ${isNew ? 'border-violet-200 bg-violet-50/40' : 'border-slate-100 bg-white hover:border-violet-200'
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
                  <MessageCountBadge count={lead.message_count} messages={lead.grouped_messages} />
                  <EventTypeBadge eventType={lead.event_type} />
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
                <SpamReviewControls spamScore={lead.spam_score} />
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
// Section header helper
// ---------------------------------------------------------------------------

function SectionHeader({ icon, title, badge, badgeColor = 'bg-violet-50 text-violet-600', subtitle, action }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${badgeColor}`}>
          {icon}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
            {badge !== undefined && badge !== null && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${badgeColor}`}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {action}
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

          const { insights: freshInsights } = await loadLeadInsights()
          if (freshInsights) {
            setInsights(freshInsights)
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

      {/* Panel Header */}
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

      <div className="space-y-8 p-6 sm:p-7">

        {error && !loading && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs font-medium text-amber-700">⚠ Some data could not be loaded: {error.message}</p>
          </div>
        )}

        {/* ── Brand Health Score ── */}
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

        {/* ── Stat Row (6 cards) ── */}
        <StatRow
          summary={insights?.summary}
          sentiment={insights?.sentiment ?? []}
          hotLeads={insights?.hotLeadsFiltered ?? []}
          urgent={insights?.urgent ?? []}
          unanswered={insights?.unansweredError ? null : (insights?.unanswered ?? [])}
          loading={loading}
        />

        {/* ── Activity Trend Line Chart ── */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
          <SectionHeader
            icon={
              <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            }
            title="Activity Trend"
            subtitle="Messages per day · last 30 days"
            badgeColor="bg-violet-50 text-violet-600"
          />
          <ActivityTrendChart trend={insights?.trend ?? []} loading={loading} />
        </div>

        {/* ── Two-column: Sentiment + Intents ── */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Sentiment distribution — clickable */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
            <SectionHeader
              icon={
                <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" />
                  <line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" />
                </svg>
              }
              title="Sentiment Breakdown"
              subtitle="Last 30 days"
              badgeColor="bg-emerald-50 text-emerald-600"
              action={<span className="text-xs text-slate-400">Click to explore</span>}
            />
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
            <SectionHeader
              icon={
                <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
              title="Top User Intents"
              subtitle="Last 30 days"
              badgeColor="bg-violet-50 text-violet-600"
              action={<span className="text-xs text-slate-400">Click to explore</span>}
            />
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

        {/* ── Hot Leads ── */}
        <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50/40 to-white p-5">
          <SectionHeader
            icon={
              <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            }
            title="Hot Leads"
            badge={!loading ? (insights?.hotLeadsFiltered?.length ?? 0) : undefined}
            badgeColor="bg-amber-100 text-amber-700"
            subtitle="High-intent · ≥ 70% confidence · incoming"
          />
          <HotLeadsSection
            hotLeadsFiltered={insights?.hotLeadsFiltered ?? []}
            loading={loading}
          />
        </div>

        {/* ── Urgent Alerts ── */}
        <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50/40 to-white p-5">
          <SectionHeader
            icon={
              <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            }
            title="Urgent / At-Risk Alerts"
            badge={!loading ? (insights?.urgent?.length ?? 0) : undefined}
            badgeColor="bg-rose-100 text-rose-700"
            subtitle="Complaints & support requests · needs follow-up"
          />
          <UrgentAlertsSection
            urgent={insights?.urgent ?? []}
            loading={loading}
          />
        </div>

        {/* ── Unanswered Leads ── */}
        <div className="rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50/40 to-white p-5">
          <SectionHeader
            icon={
              <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <path d="M9 10h.01M15 10h.01M12 10h.01" />
              </svg>
            }
            title="Unanswered Leads"
            badge={!loading && !insights?.unansweredError
              ? (insights?.unanswered?.length ?? 0)
              : undefined}
            badgeColor="bg-orange-100 text-orange-700"
            subtitle="Incoming messages waiting for a reply · all time"
          />
          <UnansweredLeadsSection
            unanswered={insights?.unanswered ?? []}
            unansweredError={insights?.unansweredError ?? null}
            loading={loading}
          />
        </div>

        {/* ── Recent Lead Activity Feed (realtime, untouched) ── */}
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
