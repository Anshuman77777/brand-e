import { useEffect, useMemo, useRef, useState } from 'react'
import { getDailyIntelligence } from '../services/dailyIntelligenceService'

const priorityStyles = {
  HIGH: 'bg-red-50 text-red-700 border-red-200',
  MEDIUM: 'bg-orange-50 text-orange-700 border-orange-200',
  LOW: 'bg-slate-100 text-slate-700 border-slate-200',
  OPPORTUNITY: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

function normalizeText(value, fallback = '—') {
  if (value === null || value === undefined || value === '') {
    return fallback
  }

  return String(value)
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
        if (!requestInFlightRef.current) {
          requestInFlightRef.current = getDailyIntelligence()
        }

        const { data: response, error: requestError } = await requestInFlightRef.current

        if (!isMounted) return

        if (requestError) {
          setError(requestError.message || 'We could not load your daily intelligence right now.')
          setData(null)
        } else {
          setData(response)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
        requestInFlightRef.current = null
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [])

  const topActions = useMemo(() => data?.top_actions || [], [data])
  const opportunities = useMemo(() => data?.opportunities || [], [data])
  const risks = useMemo(() => data?.risks || [], [data])

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-32 rounded bg-slate-200" />
          <div className="h-7 w-2/3 rounded bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-5/6 rounded bg-slate-200" />
          <div className="grid gap-3 md:grid-cols-3">
            <div className="h-24 rounded-2xl bg-slate-200" />
            <div className="h-24 rounded-2xl bg-slate-200" />
            <div className="h-24 rounded-2xl bg-slate-200" />
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">Today&apos;s brand intelligence</p>
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error}
        </div>
      </section>
    )
  }

  if (!data || (!data.headline && !data.summary && topActions.length === 0 && opportunities.length === 0 && risks.length === 0)) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">Today&apos;s brand intelligence</p>
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          There are no verified insights available yet.
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">Today&apos;s brand intelligence</p>
          <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
            {normalizeText(data.headline, 'Brand intelligence update')}
          </h3>
        </div>
      </div>

      <p className="text-sm leading-6 text-slate-600">
        {normalizeText(data.summary, 'No additional summary is available for this user yet.')}
      </p>

      {topActions.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">Top 3 actions</h4>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {topActions.slice(0, 3).map((action, index) => (
              <article key={`${action.title || 'action'}-${index}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${priorityStyles[action.priority] || priorityStyles.MEDIUM}`}>
                    {normalizeText(action.priority, 'MEDIUM')}
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">#{index + 1}</span>
                </div>

                <h5 className="text-base font-semibold text-slate-900">{normalizeText(action.title, 'Action')}</h5>
                <p className="mt-2 text-sm text-slate-600">{normalizeText(action.reason, 'No reason provided.')}</p>
                <div className="mt-3 rounded-xl bg-white px-3 py-2 text-sm text-slate-700">
                  <span className="font-semibold text-slate-800">Recommended action:</span> {normalizeText(action.recommended_action, 'Review the related insight.')}
                </div>
                <p className="mt-3 text-xs font-medium uppercase tracking-[0.1em] text-slate-400">
                  {normalizeText(action.timeframe, 'This week')}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {(opportunities.length > 0 || risks.length > 0) && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {opportunities.length > 0 && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-emerald-700">Opportunities</h4>
              <div className="mt-3 space-y-3">
                {opportunities.slice(0, 2).map((item, index) => (
                  <div key={`${item.title || 'opportunity'}-${index}`} className="rounded-xl bg-white/75 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-sm font-semibold text-slate-900">{normalizeText(item.title, 'Opportunity')}</h5>
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${priorityStyles[item.priority] || priorityStyles.OPPORTUNITY}`}>
                        {normalizeText(item.priority, 'OPPORTUNITY')}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{normalizeText(item.description, 'No opportunity details are available.')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {risks.length > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
              <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-red-700">Risks</h4>
              <div className="mt-3 space-y-3">
                {risks.slice(0, 2).map((item, index) => (
                  <div key={`${item.title || 'risk'}-${index}`} className="rounded-xl bg-white/75 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-sm font-semibold text-slate-900">{normalizeText(item.title, 'Risk')}</h5>
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${priorityStyles[item.priority] || priorityStyles.HIGH}`}>
                        {normalizeText(item.priority, 'HIGH')}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{normalizeText(item.description, 'No risk details are available.')}</p>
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
