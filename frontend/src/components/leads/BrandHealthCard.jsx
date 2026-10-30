function Skeleton({ className = '' }) {
  return <div className={`glass-panel-subtle rounded-xl skeleton-shimmer ${className}`} aria-hidden="true" />
}

function getScoreStyle(score) {
  if (score >= 75) {
    return {
      label: 'Excellent',
      color: '#10b981',
      bg: 'from-emerald-500/[0.10] to-teal-500/[0.04]',
      border: 'border-emerald-500/25',
      text: 'text-emerald-300',
      badge: 'bg-emerald-500/15 text-emerald-300',
    }
  }

  if (score >= 55) {
    return {
      label: 'Good',
      color: '#6366f1',
      bg: 'from-teal-500/[0.10] to-indigo-500/[0.05]',
      border: 'border-teal-500/25',
      text: 'text-teal-300',
      badge: 'bg-teal-500/15 text-teal-300',
    }
  }

  if (score >= 35) {
    return {
      label: 'Fair',
      color: '#f59e0b',
      bg: 'from-amber-500/[0.10] to-yellow-500/[0.04]',
      border: 'border-amber-500/25',
      text: 'text-amber-300',
      badge: 'bg-amber-500/15 text-amber-300',
    }
  }

  return {
    label: 'Needs Work',
    color: '#f43f5e',
    bg: 'from-rose-500/[0.10] to-pink-500/[0.04]',
    border: 'border-rose-500/25',
    text: 'text-rose-300',
    badge: 'bg-rose-500/15 text-rose-300',
  }
}

export default function BrandHealthCard({ score, summary, loading }) {
  if (loading) {
    return (
      <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-5 backdrop-blur-md">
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
    <div className={`flex items-center gap-5 rounded-2xl border ${style.border} bg-gradient-to-br ${style.bg} p-5 backdrop-blur-md`}>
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
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08] backdrop-blur-md">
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
