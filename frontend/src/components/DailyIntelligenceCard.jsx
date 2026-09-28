import { useEffect, useMemo, useRef, useState } from 'react'
import { getDailyIntelligence } from '../services/dailyIntelligenceService'

const priorityStyles = {
  HIGH: 'bg-red-50/70 text-red-700 border-red-200/60',
  MEDIUM: 'bg-amber-50/70 text-amber-700 border-amber-200/60',
  LOW: 'bg-white/70 text-slate-600 border-white/70',
  OPPORTUNITY: 'bg-emerald-50/70 text-emerald-700 border-emerald-200/60',
}
const railClass = {
  HIGH: 'is-high',
  MEDIUM: 'is-medium',
  LOW: 'is-low',
  OPPORTUNITY: 'is-low',
}

function normalizeText(value, fallback = '—') {
  if (value === null || value === undefined || value === '') return fallback
  return String(value)
}

function AiMark() {
  return (
    <span className="hero-orb !h-14 !w-14 !rounded-[20px] shrink-0" aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3.5l1.5 4.8 4.8 1.5-4.8 1.5L12 16.1l-1.5-4.8L5.7 9.8l4.8-1.5L12 3.5z" />
        <path d="M18.8 14.4l.7 2.2 2.2.7-2.2.7-.7 2.2-.7-2.2-2.2-.7 2.2-.7.7-2.2z" />
      </svg>
    </span>
  )
}

export default function DailyIntelligenceCard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const requestInFlightRef = useRef(null)

  useEffect(() => {
    let isMounted = true
    const loadData = async () => {
      setLoading(true)
      setError('')
      try {
        if (!requestInFlightRef.current) requestInFlightRef.current = getDailyIntelligence()
        const { data: response, error: requestError } = await requestInFlightRef.current
        if (!isMounted) return
        if (requestError) { setError(requestError.message || 'We could not load your daily intelligence right now.'); setData(null) }
        else setData(response)
      } finally { if (isMounted) setLoading(false); requestInFlightRef.current = null }
    }
    loadData()
    return () => { isMounted = false }
  }, [])

  const topActions = useMemo(() => data?.top_actions || [], [data])
  const opportunities = useMemo(() => data?.opportunities || [], [data])
  const risks = useMemo(() => data?.risks || [], [data])

  if (loading) {
    return (
      <section className="hero-glass hero-glass--feature ai-signature p-6 sm:p-8" aria-busy="true">
        <div className="relative skeleton-shimmer space-y-4" aria-hidden="true">
          <div className="h-3 w-40 rounded-full bg-white/65" />
          <div className="h-9 w-2/3 rounded-full bg-white/55" />
          <div className="h-4 w-full rounded-full bg-white/45" />
          <div className="mt-2 h-px w-full bg-white/60" />
          <div className="grid gap-4 md:grid-cols-3">
            <div className="h-36 rounded-2xl bg-white/45" />
            <div className="h-36 rounded-2xl bg-white/45" />
            <div className="h-36 rounded-2xl bg-white/45" />
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="hero-glass hero-glass--feature ai-signature p-6 sm:p-8">
        <div className="relative flex items-start gap-4">
          <AiMark />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-violet)]">Today&apos;s brand intelligence</p>
            <div className="mt-4 rounded-2xl border border-amber-200/60 bg-amber-50/55 px-4 py-3.5 text-sm text-amber-800 backdrop-blur-md">{error}</div>
          </div>
        </div>
      </section>
    )
  }

  if (!data || (!data.headline && !data.summary && topActions.length === 0 && opportunities.length === 0 && risks.length === 0)) {
    return (
      <section className="hero-glass hero-glass--feature ai-signature p-6 sm:p-8">
        <div className="relative flex items-start gap-4">
          <AiMark />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-violet)]">Today&apos;s brand intelligence</p>
            <div className="mt-4 rounded-2xl border border-white/60 bg-white/40 px-4 py-3.5 text-sm text-slate-600 backdrop-blur-md">There are no verified insights available yet.</div>
          </div>
        </div>
      </section>
    )
  }

  const actions = topActions.slice(0, 3)

  return (
    <section className="hero-glass hero-glass--feature ai-signature p-6 sm:p-8" aria-label="AI Daily Intelligence">
      {/* Signature header — asymmetric open composition */}
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/72 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-violet-700 shadow-sm backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-violet-500 animate-breathe" />
            AI Daily Intelligence
            <span className="text-violet-400/80">·</span>
            <span className="font-semibold text-violet-500/90">Signature brief</span>
          </div>
          <h3 className="mt-3 text-[24px] font-bold leading-[1.15] tracking-[-0.032em] text-slate-900 sm:text-[30px]">
            {normalizeText(data.headline, 'Brand intelligence update')}
          </h3>
          <p className="mt-2.5 max-w-3xl text-[13.5px] leading-6 text-slate-600">
            {normalizeText(data.summary, 'No additional summary is available for this user yet.')}
          </p>
        </div>
        <AiMark />
      </div>

      <div className="relative mt-6 h-px w-full bg-gradient-to-r from-white/90 via-white/50 to-transparent" />

      {actions.length > 0 && (
        <div className="relative mt-6">
          <div className="section-open-header">
            <div>
              <p className="section-open-eyebrow">Priority actions · next 24h</p>
              <p className="section-open-desc !mt-1 !max-w-none">
                Ranked recommendations from your brand signals. Start at the top.
              </p>
            </div>
            <span className="pill-glass !py-1 !text-[10px]">{actions.length} recommended</span>
          </div>

          {/* Open list with priority rails — not identical card grid */}
          <ol className="mt-4 space-y-3">
            {actions.map((action, index) => {
              const priority = normalizeText(action.priority, 'MEDIUM')
              return (
                <li
                  key={`${action.title || 'action'}-${index}`}
                  className={`glass-panel rounded-[20px] p-4 sm:p-5 transition-transform duration-200 hover:-translate-y-[2px] action-rail ${railClass[priority] || 'is-medium'}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="step-mark mt-0.5">{index + 1}</span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h5 className="text-[15px] font-bold leading-snug tracking-[-0.018em] text-slate-900">
                            {normalizeText(action.title, 'Action')}
                          </h5>
                          <span className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] backdrop-blur-md ${priorityStyles[priority] || priorityStyles.MEDIUM}`}>
                            {priority}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-5 text-slate-600">
                          {normalizeText(action.reason, 'No reason provided.')}
                        </p>
                      </div>
                    </div>
                    <span className="hidden shrink-0 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 sm:block">
                      {normalizeText(action.timeframe, 'This week')}
                    </span>
                  </div>

                  <div className="mt-3 ml-0 sm:ml-[34px] rounded-xl border border-white/60 bg-white/55 px-3.5 py-2.5 text-[13px] leading-5 text-slate-700 backdrop-blur-md">
                    <span className="font-bold text-violet-600">Do this →</span>{' '}
                    {normalizeText(action.recommended_action, 'Review the related insight.')}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      )}

      {(opportunities.length > 0 || risks.length > 0) && (
        <div className="relative mt-7 grid gap-4 lg:grid-cols-2">
          {opportunities.length > 0 && (
            <div className="glass-panel rounded-[20px] p-5" style={{ borderColor: 'rgba(16, 185, 129, 0.30)' }}>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]" />
                <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">Opportunities</h4>
              </div>
              <div className="relative mt-3.5 space-y-3">
                {opportunities.slice(0, 2).map((item, index) => (
                  <div key={`${item.title || 'opportunity'}-${index}`} className="rounded-2xl border border-white/60 bg-white/50 p-3.5 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-sm font-bold tracking-[-0.01em] text-slate-900">{normalizeText(item.title, 'Opportunity')}</h5>
                      <span className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] backdrop-blur-md ${priorityStyles[item.priority] || priorityStyles.OPPORTUNITY}`}>{normalizeText(item.priority, 'OPPORTUNITY')}</span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-600">{normalizeText(item.description, 'No opportunity details are available.')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {risks.length > 0 && (
            <div className="glass-panel rounded-[20px] p-5" style={{ borderColor: 'rgba(239, 68, 68, 0.28)' }}>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.55)]" />
                <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-700">Risks to watch</h4>
              </div>
              <div className="relative mt-3.5 space-y-3">
                {risks.slice(0, 2).map((item, index) => (
                  <div key={`${item.title || 'risk'}-${index}`} className="rounded-2xl border border-white/60 bg-white/50 p-3.5 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-sm font-bold tracking-[-0.01em] text-slate-900">{normalizeText(item.title, 'Risk')}</h5>
                      <span className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] backdrop-blur-md ${priorityStyles[item.priority] || priorityStyles.HIGH}`}>{normalizeText(item.priority, 'HIGH')}</span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-600">{normalizeText(item.description, 'No risk details are available.')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
