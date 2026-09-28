function Skeleton({ className = '' }) {
  return <div className={`glass-panel-subtle rounded-xl skeleton-shimmer ${className}`} aria-hidden="true" />
}

function getScoreStyle(score) {
  if (score >= 75) {
    return {
      label: 'Excellent',
      color: '#10b981',
      bg: 'from-emerald-50 to-teal-50',
      border: 'border-emerald-100',
      text: 'text-emerald-600',
      badge: 'bg-emerald-100 text-emerald-700',
    }
  }

  if (score >= 55) {
    return {
      label: 'Good',
      color: '#6366f1',
      bg: 'from-violet-50 to-indigo-50',
      border: 'border-violet-100',
      text: 'text-violet-600',
      badge: 'bg-violet-100 text-violet-700',
    }
  }

  if (score >= 35) {
    return {
      label: 'Fair',
      color: '#f59e0b',
      bg: 'from-amber-50 to-yellow-50',
      border: 'border-amber-100',
      text: 'text-amber-600',
      badge: 'bg-amber-100 text-amber-700',
    }
  }

  return {
    label: 'Needs Work',
    color: '#f43f5e',
    bg: 'from-rose-50 to-pink-50',
    border: 'border-rose-100',
    text: 'text-rose-600',
    badge: 'bg-rose-100 text-rose-700',
  }
}

export default function BrandHealthCard({ score, summary, loading }) {
  if (loading) {
    return (
      <div className="flex items-center gap-5 rounded-2xl border border-slate-100 bg-gradient-to-br from-violet-50 to-slate-50 p-5">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-2 w-full" />
        </div>
      </div>
    )
  }

  if (score === null || score === undefined) {
    return (
      <div className="flex items-center gap-4 glass-panel-subtle rounded-2xl border-dashed p-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/50 text-2xl font-bold text-slate-300 backdrop-blur-md">
          —
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-500">Brand Health Score</p>
          <p className="mt-0.5 text-xs text-slate-400">Not enough data yet to compute a score.</p>
        </div>
      </div>
    )
  }

  const style = getScoreStyle(score)
  const circumference = 2 * Math.PI * 30
  const offset = circumference - (score / 100) * circumference

  return (
    <div className={`flex items-center gap-5 rounded-2xl border ${style.border} bg-gradient-to-br ${style.bg} p-5`}>
      <div className="relative shrink-0">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="7" />
          <circle
            cx="40"
            cy="40"
            r="30"
            fill="none"
            stroke={style.color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 40 40)"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-xl font-bold ${style.text}`}>{score}</span>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-slate-700">Brand Health Score</p>
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${style.badge}`}>
            {style.label}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-400">
          Based on {summary?.totalEvents ?? 0} events · {summary?.uniqueUsers ?? 0} unique users
        </p>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/55 backdrop-blur-md">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${score}%`, background: style.color }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-slate-400">
          <span>0</span>
          <span className={style.text}>{score}/100</span>
          <span>100</span>
        </div>
      </div>
    </div>
  )
}
