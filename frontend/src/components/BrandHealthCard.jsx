export default function BrandHealthCard({ snapshot }) {
  if (!snapshot) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            ✦
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Brand Health
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              No brand health data available yet.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const score = Number(snapshot.brand_health_score || 0)

  const getScoreStyle = () => {
    if (score >= 80) {
      return {
        text: 'text-emerald-600',
        bg: 'bg-emerald-50',
        label: 'Healthy',
      }
    }

    if (score >= 50) {
      return {
        text: 'text-amber-600',
        bg: 'bg-amber-50',
        label: 'Moderate',
      }
    }

    return {
      text: 'text-red-600',
      bg: 'bg-red-50',
      label: 'Needs Attention',
    }
  }

  const scoreStyle = getScoreStyle()

  return (
    <div className="space-y-5">

      {/* Score Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 3l2.8 5.7L21 9.6l-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z" />
            </svg>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Brand Health Score
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Last 7 days · {snapshot.total_interactions || 0} interactions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${scoreStyle.bg} ${scoreStyle.text}`}
          >
            {scoreStyle.label}
          </span>

          <div className="text-3xl font-bold text-slate-900">
            {score}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div>
        <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
          <span>Overall health</span>
          <span>{score}/100</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-violet-500 transition-all duration-500"
            style={{
              width: `${Math.min(Math.max(score, 0), 100)}%`,
            }}
          />
        </div>
      </div>

      {/* Sentiment Metrics */}
      <div className="grid gap-3 sm:grid-cols-3">

        {/* Positive */}
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-emerald-700">
              Positive
            </p>

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {snapshot.positive_count || 0}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            positive interactions
          </p>
        </div>

        {/* Neutral */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">
              Neutral
            </p>

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M5 12h14" />
              </svg>
            </div>
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {snapshot.neutral_count || 0}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            neutral interactions
          </p>
        </div>

        {/* Negative */}
        <div className="rounded-2xl border border-red-100 bg-red-50/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-red-700">
              Negative
            </p>

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-red-600">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M6 6l12 12" />
                <path d="M18 6L6 18" />
              </svg>
            </div>
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {snapshot.negative_count || 0}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            negative interactions
          </p>
        </div>

      </div>
    </div>
  )
}