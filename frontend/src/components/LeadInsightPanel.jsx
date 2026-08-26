import { useEffect, useState } from 'react'
import { loadLeadInsights } from '../services/leadInsightService'

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Pulsing skeleton placeholder */
function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-100 ${className}`}
    />
  )
}

/** Sentiment colour mapping */
function sentimentColor(s) {
  if (s === 'positive') return { bar: '#10b981', text: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' }
  if (s === 'negative') return { bar: '#f43f5e', text: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100' }
  return { bar: '#94a3b8', text: 'text-slate-500', bg: 'bg-slate-50', border: 'border-slate-200' }
}

/** Intent label map */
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

/** Intent colour accent */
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

/** Format a day string "YYYY-MM-DD" → "Aug 14" */
function fmtDay(iso) {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** Relative time e.g. "3 hr ago" */
function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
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
      label: 'Hot Leads',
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
// Section: Sentiment Distribution
// ---------------------------------------------------------------------------

function SentimentBar({ sentiment, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-full" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-5 w-full" />)}
      </div>
    )
  }

  const total = sentiment.reduce((s, r) => s + r.count, 0)

  if (total === 0) {
    return <p className="text-sm text-slate-400 italic">No sentiment data yet.</p>
  }

  // Stacked bar
  const bars = ['positive', 'neutral', 'negative'].map((s) => {
    const found = sentiment.find((r) => r.sentiment === s)
    return { sentiment: s, count: found?.count ?? 0 }
  })

  return (
    <div className="space-y-4">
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
              style={{ width: `${pct}%`, background: bar, transition: 'width 600ms ease' }}
            />
          )
        })}
      </div>

      {/* Legend rows */}
      {bars.map(({ sentiment: s, count }) => {
        const pct = total > 0 ? Math.round((count / total) * 100) : 0
        const { bar, text, bg, border } = sentimentColor(s)
        return (
          <div key={s} className={`flex items-center justify-between rounded-xl border ${border} ${bg} px-4 py-2.5`}>
            <div className="flex items-center gap-2.5">
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: bar }} />
              <span className={`text-sm font-medium capitalize ${text}`}>{s}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/60">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: bar }}
                />
              </div>
              <span className="w-8 text-right text-xs font-semibold text-slate-700">{count}</span>
              <span className="w-10 text-right text-xs text-slate-400">{pct}%</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: Top Intents
// ---------------------------------------------------------------------------

function IntentList({ intents, loading }) {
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
        return (
          <div
            key={intent}
            className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-2.5 transition hover:border-slate-200 hover:bg-white"
          >
            <span className="w-5 text-center text-xs font-bold text-slate-300">
              {idx + 1}
            </span>

            <span className="flex-1 text-sm font-medium text-slate-700">
              {INTENT_LABELS[intent] || intent}
            </span>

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
          </div>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section: 14-Day Engagement Trend (SVG bar chart)
// ---------------------------------------------------------------------------

// function TrendChart({ daily, loading }) {
//   if (loading) {
//     return <Skeleton className="h-40 w-full" />
//   }

//   const maxVal = Math.max(...(daily ?? []).map((d) => d.events), 1)

//   if (!daily || daily.every((d) => d.events === 0)) {
//     return (
//       <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-slate-200">
//         <p className="text-sm text-slate-400 italic">No event data in the last 14 days.</p>
//       </div>
//     )
//   }

//   return (
//     <div className="space-y-2">
//       <div className="flex h-36 items-end gap-1.5">
//         {(daily ?? []).map(({ day, events }) => {
//           const pct = Math.max((events / maxVal) * 100, events > 0 ? 6 : 0)
//           return (
//             <div
//               key={day}
//               title={`${fmtDay(day)}: ${events} events`}
//               className="group relative flex flex-1 flex-col items-center justify-end"
//             >
//               {/* Tooltip */}
//               <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 scale-0 rounded-lg bg-slate-800 px-2.5 py-1.5 text-center text-xs text-white opacity-0 shadow-lg transition group-hover:scale-100 group-hover:opacity-100">
//                 <p className="font-semibold">{events}</p>
//                 <p className="text-slate-300">{fmtDay(day)}</p>
//               </div>

//               <div
//                 className="w-full rounded-t-lg bg-violet-200 transition-all duration-300 group-hover:bg-violet-500"
//                 style={{ height: `${pct}%` }}
//               />
//             </div>
//           )
//         })}
//       </div>

//       {/* X-axis labels — show first, middle, last */}
//       {daily && daily.length > 0 && (
//         <div className="flex justify-between px-0.5 text-xs text-slate-400">
//           <span>{fmtDay(daily[0].day)}</span>
//           <span>{fmtDay(daily[Math.floor(daily.length / 2)]?.day)}</span>
//           <span>{fmtDay(daily[daily.length - 1].day)}</span>
//         </div>
//       )}
//     </div>
//   )
// }

// ---------------------------------------------------------------------------
// Section: Hot Leads Feed
// ---------------------------------------------------------------------------

function HotLeadsFeed({ hotLeads, loading }) {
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
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-600">No hot leads yet</p>
        <p className="mt-1 text-xs text-slate-400">
          High-confidence purchase intent signals will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {hotLeads.map((lead, i) => {
        const { text: sentText, bg: sentBg } = sentimentColor(lead.sentiment)
        const confPct = Math.round((lead.sentiment_confidence ?? 0) * 100)
        const accent = intentAccent(lead.intent)

        return (
          <div
            key={i}
            className="group flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:border-violet-200 hover:shadow-md"
          >
            {/* Avatar */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-sm font-bold text-violet-600">
              {(lead.username || '?').charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-slate-900">
                  @{lead.username}
                </p>
                <span className="text-xs text-slate-400 shrink-0">{timeAgo(lead.created_at)}</span>
              </div>

              <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                {lead.content || 'No message content'}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                {/* Intent badge */}
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                  style={{ background: accent }}
                >
                  {INTENT_LABELS[lead.intent] || lead.intent}
                </span>

                {/* Sentiment badge */}
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${sentBg} ${sentText}`}>
                  {lead.sentiment}
                </span>

                {/* Confidence */}
                <span className="text-xs text-slate-400">
                  {confPct}% confidence
                </span>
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

  useEffect(() => {
    let active = true

    const fetchInsights = async () => {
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

    fetchInsights()

    return () => { active = false }
  }, [])

  // ── No Instagram account linked ──────────────────────────────────────────
  if (!loading && !accountLinked) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              ✦
            </div>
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
            Connect your Instagram account in Settings to start seeing real-time lead insights
            from your DMs and comments.
          </p>
        </div>
      </div>
    )
  }

  // ── Main Panel ────────────────────────────────────────────────────────────
  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            ✦
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Lead Insight</h3>
            <p className="text-xs text-slate-500">Instagram analytics · Last 30 days</p>
          </div>
        </div>

        {!loading && (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600">
            Live data
          </span>
        )}
      </div>

      <div className="space-y-6 p-6 sm:p-7">

        {/* Error banner */}
        {error && !loading && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs font-medium text-amber-700">
              ⚠ Some data could not be loaded: {error.message}
            </p>
          </div>
        )}

        {/* Stat row */}
        <StatRow
          summary={insights?.summary}
          sentiment={insights?.sentiment ?? []}
          hotLeads={insights?.hotLeads ?? []}
          loading={loading}
        />

        {/* Two-column: sentiment + intents */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Sentiment distribution */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
            <h4 className="mb-4 text-sm font-semibold text-slate-700">
              Sentiment Distribution
            </h4>
            <SentimentBar sentiment={insights?.sentiment ?? []} loading={loading} />
          </div>

          {/* Top intents */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
            <h4 className="mb-4 text-sm font-semibold text-slate-700">
              Top User Intents
            </h4>
            <IntentList intents={insights?.intents ?? []} loading={loading} />
          </div>

        </div>

        {/* 14-day trend
        <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
          <h4 className="mb-4 text-sm font-semibold text-slate-700">
            14-Day Engagement Trend
          </h4>
          <TrendChart daily={insights?.daily ?? []} loading={loading} />
        </div> */}

        {/* Hot leads */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-700">
              🔥 Recent Lead Activity
            </h4>
            <span className="text-xs text-slate-400">
              Live from instagram_analytics
            </span>
          </div>
          <HotLeadsFeed hotLeads={insights?.hotLeads ?? []} loading={loading} />
        </div>

      </div>
    </div>
  )
}
