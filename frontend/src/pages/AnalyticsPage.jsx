import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  syncInstagramData,
  getAnalyticsOverview,
  getAnalyticsPosts,
  getContentTypePerformance,
  getAIInsights,
  generateContentIdeas,
} from '../services/analyticsService'

// ============================================================
// ICONS
// ============================================================

function RefreshIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
    </svg>
  )
}
function ChartIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 19V5" /><path d="M4 19h16" /><path d="M7 16v-5M12 16V8M17 16V5" />
    </svg>
  )
}
function EyeIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}
function HeartIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  )
}
function UsersIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </svg>
  )
}
function SparklesIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z" />
      <path d="M19 16l.6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6L19 16z" />
    </svg>
  )
}
function LightbulbIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <line x1="9" y1="18" x2="15" y2="18" /><line x1="10" y1="22" x2="14" y2="22" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0018 8 6 6 0 006 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 018.91 14" />
    </svg>
  )
}
function ImageIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  )
}
function ExternalLinkIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
      <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}
function AlertIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}
function VideoIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  )
}
function GridIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
    </svg>
  )
}

// ============================================================
// UTILS
// ============================================================

function fmt(n) {
  if (n == null) return 'N/A'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })
}

function fmtLastSynced(iso) {
  if (!iso) return null
  const d = new Date(iso)
  if (isNaN(d.getTime())) return null
  const now = new Date()
  const diffSec = Math.floor((now - d) / 1000)
  if (diffSec < 60) return 'Just now'
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
  if (diffSec < 86400 && d.getDate() === now.getDate()) {
    return `Today at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
  }
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}


function mediaTypeLabel(t) {
  if (!t) return 'Post'
  if (t === 'VIDEO') return 'Reel'
  if (t === 'CAROUSEL_ALBUM') return 'Carousel'
  return 'Image'
}

function mediaTypeIcon(t) {
  if (t === 'VIDEO') return <VideoIcon className="h-3 w-3" />
  if (t === 'CAROUSEL_ALBUM') return <GridIcon className="h-3 w-3" />
  return <ImageIcon className="h-3 w-3" />
}

function mediaTypeBadgeClass(t) {
  if (t === 'VIDEO') return 'bg-violet-50 text-violet-600'
  if (t === 'CAROUSEL_ALBUM') return 'bg-blue-50 text-blue-600'
  return 'bg-white/50 text-slate-600 backdrop-blur-md'
}

const CATEGORY_COLORS = {
  Product: '#7c3aed',
  Educational: '#0ea5e9',
  Promotional: '#f59e0b',
  Entertainment: '#ec4899',
  'Behind the Scenes': '#10b981',
  'Customer Story': '#f97316',
  Tutorial: '#06b6d4',
  Announcement: '#8b5cf6',
  Lifestyle: '#84cc16',
  Other: '#94a3b8',
}

function categoryColor(cat) {
  return CATEGORY_COLORS[cat] || '#94a3b8'
}

// ============================================================
// SKELETON LOADER
// ============================================================

function Skeleton({ className = '' }) {
  return <div className={`glass-panel-subtle rounded-xl skeleton-shimmer ${className}`} aria-hidden="true" />
}

// ============================================================
// METRIC CARD
// ============================================================

function MetricCard({ label, value, icon: Icon, color = 'violet', tooltip }) {
  const colors = {
    violet: 'bg-violet-50 text-violet-600',
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    pink: 'bg-pink-50 text-pink-600',
  }
  return (
    <div className="stat-tile p-5" title={tooltip}>
      <div className="flex items-center justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[color] || colors.violet}`}>
          <Icon className="h-5 w-5" />
        </div>
        <span className="h-1.5 w-1.5 rounded-full bg-white/80 shadow-[0_0_8px_rgba(124,58,237,0.55)]" aria-hidden />
      </div>
      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">{label}</p>
      <h3 className="mt-1.5 text-[26px] font-bold tracking-[-0.03em] text-slate-900">{value}</h3>
    </div>
  )
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-white/55 bg-white/22 px-6 py-16 text-center backdrop-blur-md" role="status">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-400">
        <ChartIcon className="h-7 w-7" aria-hidden />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-800">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

// ============================================================
// ERROR BANNER
// ============================================================

function ErrorBanner({ message, onDismiss }) {
  return (
    <div className="glass-panel rounded-2xl !border-red-200/60 px-4 py-3 text-sm text-red-800">
      <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
      <div className="flex-1">{message}</div>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 text-red-400 hover:text-red-600">✕</button>
      )}
    </div>
  )
}

// ============================================================
// POST CARD
// ============================================================

function PostCard({ post, onClick }) {
  const ins = post.insights || {}
  const thumb = post.thumbnail_url || post.media_url

  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col overflow-hidden glass-panel rounded-[24px] transition hover:border-white/75 hover:shadow-md text-left interactive-glass"
    >
      {/* Thumbnail */}
      <div className="relative aspect-square w-full overflow-hidden bg-white/45 backdrop-blur-md">
        {thumb ? (
          <img src={thumb} alt="Post thumbnail" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <ImageIcon className="h-10 w-10" />
          </div>
        )}
        {/* Type badge */}
        <span className={`absolute top-2 left-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${mediaTypeBadgeClass(post.media_type)}`}>
          {mediaTypeIcon(post.media_type)}{mediaTypeLabel(post.media_type)}
        </span>
        {/* Category badge */}
        {post.category && (
          <span
            className="absolute top-2 right-2 rounded-full px-2 py-0.5 text-xs font-medium text-white"
            style={{ backgroundColor: categoryColor(post.category) }}
          >
            {post.category}
          </span>
        )}
      </div>

      {/* Metrics row */}
      <div className="p-3">
        <p className="line-clamp-2 text-xs text-slate-600 mb-2">
          {post.caption?.slice(0, 80) || 'No caption'}
          {post.caption?.length > 80 ? '…' : ''}
        </p>
        <p className="text-xs text-slate-400 mb-2">{fmtDate(post.timestamp)}</p>
        <div className="grid grid-cols-3 gap-1 text-center">
          {[
            { label: 'Reach', value: ins.reach },
            { label: 'Likes', value: ins.likes },
            { label: 'ER%', value: ins.engagement_rate != null ? `${ins.engagement_rate.toFixed(1)}%` : null },
          ].map(m => (
            <div key={m.label} className="rounded-lg bg-white/45 px-1 py-1.5 backdrop-blur-md">
              <p className="text-xs font-semibold text-slate-800">{m.value != null ? (typeof m.value === 'string' ? m.value : fmt(m.value)) : 'N/A'}</p>
              <p className="text-[10px] text-slate-400">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
    </button>
  )
}

// ============================================================
// POST DETAIL MODAL
// ============================================================

function PostDetailModal({ post, onClose }) {
  if (!post) return null
  const ins = post.insights || {}
  const thumb = post.thumbnail_url || post.media_url

  const metrics = [
    { label: 'Reach', value: ins.reach },
    { label: 'Impressions', value: ins.impressions },
    { label: 'Likes', value: ins.likes },
    { label: 'Comments', value: ins.comments },
    { label: 'Shares', value: ins.shares },
    { label: 'Saves', value: ins.saves },
    { label: 'Plays', value: ins.plays },
    { label: 'Engagement', value: ins.engagement },
    { label: 'Eng. Rate', value: ins.engagement_rate != null ? `${ins.engagement_rate.toFixed(2)}%` : null },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="sheet-glass relative w-full max-w-xl overflow-auto rounded-3xl max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/55 text-slate-500 backdrop-blur-md hover:bg-white/80"
        >
          ✕
        </button>

        {/* Thumbnail */}
        {thumb && (
          <div className="aspect-square w-full overflow-hidden rounded-t-3xl bg-white/45 backdrop-blur-md">
            <img src={thumb} alt="Post" className="h-full w-full object-cover" />
          </div>
        )}

        <div className="p-6">
          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${mediaTypeBadgeClass(post.media_type)}`}>
              {mediaTypeIcon(post.media_type)}{mediaTypeLabel(post.media_type)}
            </span>
            {post.category && (
              <span className="rounded-full px-2.5 py-1 text-xs font-medium text-white" style={{ backgroundColor: categoryColor(post.category) }}>
                {post.category}
              </span>
            )}
            <span className="text-xs text-slate-400 py-1">{fmtDate(post.timestamp)}</span>
          </div>

          {/* Caption */}
          {post.caption && (
            <p className="text-sm text-slate-700 leading-6 mb-4 line-clamp-4">{post.caption}</p>
          )}

          {/* Metrics grid */}
          <div className="grid grid-cols-3 gap-3">
            {metrics.map(m => (
              <div key={m.label} className="glass-panel-subtle rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-slate-900">
                  {m.value != null ? (typeof m.value === 'string' ? m.value : fmt(m.value)) : 'N/A'}
                </p>
                <p className="text-xs text-slate-500">{m.label}</p>
              </div>
            ))}
          </div>

          {/* View on Instagram */}
          {post.permalink && (
            <a
              href={post.permalink}
              target="_blank"
              rel="noreferrer"
              className="btn-glass-primary mt-4 justify-center gap-2 px-4 py-2.5 text-sm"
            >
              View on Instagram <ExternalLinkIcon />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// TABS
// ============================================================

const TABS = [
  { id: 'overview', label: 'Overview', Icon: ChartIcon },
  { id: 'posts', label: 'Posts', Icon: ImageIcon },
  { id: 'insights', label: 'Content Insights', Icon: SparklesIcon },
  { id: 'recommendations', label: 'Recommendations', Icon: LightbulbIcon },
]

// ============================================================
// TAB: OVERVIEW
// ============================================================

function OverviewTab({ overview, posts, contentTypes, loading }) {
  const [chartMetric, setChartMetric] = useState('reach')
  const [timeRange, setTimeRange] = useState('7d')

  // Build time-series data based on selected time range
  const chartData = useMemo(() => {
    if (!posts || posts.length === 0) return []

    if (timeRange === '7d') {
      // Generate past 7 days up to today
      const days = []
      const now = new Date()
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now)
        d.setDate(d.getDate() - i)
        const dateKey = d.toISOString().split('T')[0]
        const displayLabel = i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
        days.push({
          key: dateKey,
          date: displayLabel,
          reach: 0,
          likes: 0,
          engagement: 0,
          saves: 0,
          postCount: 0,
        })
      }

      // Aggregate posts published in these 7 days
      posts.forEach(p => {
        if (!p.timestamp || !p.insights) return
        const postKey = p.timestamp.split('T')[0]
        const dayMatch = days.find(d => d.key === postKey)
        if (dayMatch) {
          dayMatch.reach += (p.insights.reach ?? 0)
          dayMatch.likes += (p.insights.likes ?? 0)
          dayMatch.engagement += (p.insights.engagement ?? 0)
          dayMatch.saves += (p.insights.saves ?? 0)
          dayMatch.postCount += 1
        }
      })
      return days
    }

    if (timeRange === '30d') {
      const days = []
      const now = new Date()
      for (let i = 29; i >= 0; i -= 2) {
        const d = new Date(now)
        d.setDate(d.getDate() - i)
        const dateKey = d.toISOString().split('T')[0]
        const displayLabel = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
        days.push({
          key: dateKey,
          date: displayLabel,
          reach: 0,
          likes: 0,
          engagement: 0,
          saves: 0,
        })
      }
      posts.forEach(p => {
        if (!p.timestamp || !p.insights) return
        const postDate = new Date(p.timestamp)
        const diffDays = Math.floor((now - postDate) / (86400 * 1000))
        if (diffDays >= 0 && diffDays < 30) {
          const closest = days.reduce((prev, curr) => {
            const prevDiff = Math.abs(new Date(prev.key) - postDate)
            const currDiff = Math.abs(new Date(curr.key) - postDate)
            return currDiff < prevDiff ? curr : prev
          }, days[0])
          if (closest) {
            closest.reach += (p.insights.reach ?? 0)
            closest.likes += (p.insights.likes ?? 0)
            closest.engagement += (p.insights.engagement ?? 0)
            closest.saves += (p.insights.saves ?? 0)
          }
        }
      })
      return days
    }

    // Default 'all': plot all posts chronologically
    return posts
      .filter(p => p.timestamp && p.insights)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
      .map(p => ({
        date: fmtDate(p.timestamp),
        reach: p.insights.reach ?? 0,
        likes: p.insights.likes ?? 0,
        engagement: p.insights.engagement ?? 0,
        saves: p.insights.saves ?? 0,
      }))
  }, [posts, timeRange])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (!posts?.length) {
    return (
      <EmptyState
        title="No Instagram posts synced yet"
        description="Connect and sync your account to see real reach, engagement, and trend charts. Empty metrics are not shown as zeros."
      />
    )
  }

  const hasRecentActivity = timeRange !== '7d' || chartData.some(d => (d[chartMetric] || 0) > 0)

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total Reach" value={fmt(overview?.total_reach)} icon={UsersIcon} color="violet" tooltip="Total unique accounts reached across all posts" />
        <MetricCard label="Total Likes" value={fmt(overview?.total_likes)} icon={HeartIcon} color="pink" tooltip="Total likes across all posts" />
        <MetricCard label="Total Engagement" value={fmt(overview?.total_engagement)} icon={ChartIcon} color="blue" tooltip="Sum of likes + comments + shares + saves" />
        <MetricCard label="Avg. Engagement Rate" value={overview?.avg_engagement_rate != null ? `${overview.avg_engagement_rate.toFixed(1)}%` : 'N/A'} icon={EyeIcon} color="emerald" tooltip="Average engagement / reach × 100 across all posts" />
      </div>

      {/* Secondary row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Total Impressions" value={fmt(overview?.total_impressions)} icon={EyeIcon} color="amber" />
        <MetricCard label="Total Saves" value={fmt(overview?.total_saves)} icon={ChartIcon} color="blue" />
        <MetricCard label="Total Posts" value={overview?.post_count ?? 0} icon={ImageIcon} color="violet" />
      </div>

      {/* Performance Chart — integrated glass data surface */}
      <div className="chart-glass p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--brand-violet)]">Trend</p>
            <h3 className="mt-1 text-[15px] font-bold tracking-[-0.02em] text-slate-900">Performance Over Time</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {timeRange === '7d' ? 'Recent 7 days' : timeRange === '30d' ? 'Last 30 days' : `All ${posts?.length || 0} posts`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Time range switcher */}
            <div className="tabs-glass !p-1">
              {[
                { id: '7d', label: 'Recent 7 Days' },
                { id: '30d', label: '30 Days' },
                { id: 'all', label: 'All Time' },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setTimeRange(t.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    timeRange === t.id
                      ? 'active !bg-white !text-slate-900'
                      : ''
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Metric switcher */}
            <div className="tabs-glass !p-1">
              {['reach', 'likes', 'engagement', 'saves'].map(m => (
                <button
                  key={m}
                  onClick={() => setChartMetric(m)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition ${
                    chartMetric === m
                      ? 'active !bg-white !text-violet-600'
                      : ''
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={fmt} width={48} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.10)',
                  fontSize: '12px',
                  background: 'rgba(20,10,38,0.94)',
                  boxShadow: '0 16px 48px rgba(0,0,0,0.35)',
                  color: '#F8FAFC',
                  backdropFilter: 'blur(16px)',
                }}
                formatter={v => [fmt(v), chartMetric.charAt(0).toUpperCase() + chartMetric.slice(1)]}
              />
              <Area type="monotone" dataKey={chartMetric} stroke="#7C3AED" strokeWidth={2.25} fill="url(#colorMetric)" dot={{ r: 3, fill: '#7C3AED', strokeWidth: 0 }} activeDot={{ r: 5, fill: '#A855F7', stroke: '#fff', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : !posts?.length ? (
          <EmptyState
            title="No performance data yet"
            description="Sync your Instagram account to populate reach, likes, and engagement trends. No sample or placeholder numbers are shown."
            action={
              <span className="text-xs text-slate-400">Use “Sync Instagram Data” above once connected.</span>
            }
          />
        ) : (
          <div className="flex h-40 flex-col items-center justify-center gap-1 text-center">
            <p className="text-sm font-medium text-slate-500">No data in this time range</p>
            <p className="text-xs text-slate-400">Try another range, or sync your Instagram account first.</p>
          </div>
        )}

        {/* Helpful notice when 7-day window has no posts */}
        {timeRange === '7d' && !hasRecentActivity && (posts?.length || 0) > 0 && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-violet-50 px-3.5 py-2.5 text-xs text-violet-800">
            <span>
              Showing recent 7 days. Your {posts.length} posts were published on earlier dates.
            </span>
            <button
              onClick={() => setTimeRange('all')}
              className="ml-2 font-semibold text-violet-700 underline hover:text-violet-900"
            >
              View All Posts ({posts.length}) →
            </button>
          </div>
        )}
      </div>


      {/* Content Type Comparison */}
      {contentTypes?.length > 0 && (
        <div className="stat-tile p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-5">Content Type Performance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={contentTypes} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="media_type" tickFormatter={mediaTypeLabel} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={fmt} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(20,10,38,0.94)', color: '#F8FAFC', fontSize: '12px' }}
                formatter={(v, name) => [fmt(v), name]}
                labelFormatter={mediaTypeLabel}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="avg_reach" name="Avg Reach" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              <Bar dataKey="avg_engagement" name="Avg Engagement" fill="#06b6d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          {/* Summary table */}
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/50">
                  {['Type', 'Posts', 'Avg Reach', 'Avg Likes', 'Avg Saves', 'Avg ER%'].map(h => (
                    <th key={h} className="py-2 pr-4 text-left font-semibold text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {contentTypes.map(ct => (
                  <tr key={ct.media_type} className="border-b border-white/45">
                    <td className="py-2 pr-4 font-medium text-slate-800">{mediaTypeLabel(ct.media_type)}</td>
                    <td className="py-2 pr-4 text-slate-600">{ct.post_count}</td>
                    <td className="py-2 pr-4 text-slate-600">{fmt(ct.avg_reach)}</td>
                    <td className="py-2 pr-4 text-slate-600">{fmt(ct.avg_likes)}</td>
                    <td className="py-2 pr-4 text-slate-600">{fmt(ct.avg_saves)}</td>
                    <td className="py-2 pr-4 text-slate-600">{ct.avg_engagement_rate?.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// TAB: POSTS
// ============================================================

function PostsTab({ posts, loading }) {
  const [selectedPost, setSelectedPost] = useState(null)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [sortBy, setSortBy] = useState('timestamp')

  const now = Date.now()
  const filtered = (posts || [])
    .filter(p => {
      if (filterType !== 'all' && p.media_type !== filterType) return false
      if (search && !p.caption?.toLowerCase().includes(search.toLowerCase())) return false
      if (dateFilter === '7d') {
        const postTime = new Date(p.timestamp).getTime()
        if (now - postTime > 7 * 86400 * 1000) return false
      } else if (dateFilter === '30d') {
        const postTime = new Date(p.timestamp).getTime()
        if (now - postTime > 30 * 86400 * 1000) return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'reach') return (b.insights?.reach || 0) - (a.insights?.reach || 0)
      if (sortBy === 'engagement') return (b.insights?.engagement_rate || 0) - (a.insights?.engagement_rate || 0)
      if (sortBy === 'likes') return (b.insights?.likes || 0) - (a.insights?.likes || 0)
      return new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
    })

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-64" />)}
      </div>
    )
  }

  if (!posts?.length) {
    return <EmptyState title="No posts yet" description="Sync your Instagram account to see your posts and their performance." />
  }

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search captions…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="rounded-xl glass-panel px-3 py-2 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
        />
        <select
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
          className="rounded-xl glass-panel px-3 py-2 text-sm outline-none focus:border-violet-400"
        >
          <option value="all">All Dates ({posts.length})</option>
          <option value="7d">Recent 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          className="rounded-xl glass-panel px-3 py-2 text-sm outline-none focus:border-violet-400"
        >
          <option value="all">All types</option>
          <option value="IMAGE">Image</option>
          <option value="VIDEO">Reel</option>
          <option value="CAROUSEL_ALBUM">Carousel</option>
        </select>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          className="rounded-xl glass-panel px-3 py-2 text-sm outline-none focus:border-violet-400"
        >
          <option value="timestamp">Latest first</option>
          <option value="reach">Highest reach</option>
          <option value="engagement">Highest ER%</option>
          <option value="likes">Most liked</option>
        </select>
        <span className="self-center text-xs text-slate-400">{filtered.length} posts</span>
      </div>

      {/* Empty in selected date range */}
      {filtered.length === 0 && posts.length > 0 && (
        <div className="glass-panel rounded-[24px] border-dashed p-8 text-center text-sm text-[var(--text-muted)]">
          No posts found matching the current filters ({dateFilter === '7d' ? 'last 7 days' : dateFilter === '30d' ? 'last 30 days' : 'search'}).
          <div className="mt-3">
            <button
              onClick={() => { setDateFilter('all'); setFilterType('all'); setSearch('') }}
              className="btn-glass-primary btn-sm"
            >
              Reset Filters & Show All Posts ({posts.length})
            </button>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map(post => (
          <PostCard key={post.id} post={post} onClick={() => setSelectedPost(post)} />
        ))}
      </div>

      {selectedPost && <PostDetailModal post={selectedPost} onClose={() => setSelectedPost(null)} />}
    </div>
  )
}


// ============================================================
// TAB: CONTENT INSIGHTS
// ============================================================

function ContentInsightsTab({ posts, contentTypes, loading }) {
  // Aggregate by category
  const categories = {}
  ;(posts || []).forEach(p => {
    const cat = p.category || 'Other'
    if (!categories[cat]) categories[cat] = { count: 0, reach: [], engagement_rate: [], saves: [] }
    categories[cat].count++
    if (p.insights?.reach != null) categories[cat].reach.push(p.insights.reach)
    if (p.insights?.engagement_rate != null) categories[cat].engagement_rate.push(p.insights.engagement_rate)
    if (p.insights?.saves != null) categories[cat].saves.push(p.insights.saves)
  })

  const catList = Object.entries(categories)
    .map(([name, d]) => ({
      name,
      count: d.count,
      avg_reach: d.reach.length ? Math.round(d.reach.reduce((a, b) => a + b, 0) / d.reach.length) : 0,
      avg_er: d.engagement_rate.length ? (d.engagement_rate.reduce((a, b) => a + b, 0) / d.engagement_rate.length).toFixed(1) : '0',
      avg_saves: d.saves.length ? Math.round(d.saves.reduce((a, b) => a + b, 0) / d.saves.length) : 0,
    }))
    .sort((a, b) => b.avg_reach - a.avg_reach)

  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32" />)}</div>

  if (!posts?.length) {
    return <EmptyState title="No posts to analyze" description="Sync your Instagram data first to see content category insights." />
  }

  return (
    <div className="space-y-6">
      {/* Category breakdown chart */}
      <div className="stat-tile p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-1">Content Category Distribution</h3>
        <p className="text-xs text-slate-500 mb-5">AI-classified from your post captions</p>
        <div className="flex flex-wrap gap-3">
          {catList.map(c => {
            const pct = Math.round((c.count / (posts?.length || 1)) * 100)
            return (
              <div key={c.name} className="flex items-center gap-2 glass-panel-subtle rounded-xl px-3 py-2">
                <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: categoryColor(c.name) }} />
                <span className="text-xs font-medium text-slate-700">{c.name}</span>
                <span className="pill-glass !px-2 text-[10px]">{c.count} posts · {pct}%</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Category performance table */}
      <div className="stat-tile p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-5">Performance by Content Category</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-white/50">
                {['Category', 'Posts', 'Avg Reach', 'Avg ER%', 'Avg Saves'].map(h => (
                  <th key={h} className="py-2 pr-5 text-left font-semibold text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {catList.map((c, i) => (
                <tr key={c.name} className="border-b border-white/45 hover:bg-white/40 transition">
                  <td className="py-3 pr-5">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: categoryColor(c.name) }} />
                      <span className="font-medium text-slate-800">{c.name}</span>
                      {i === 0 && <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600">Top</span>}
                    </div>
                  </td>
                  <td className="py-3 pr-5 text-slate-600">{c.count}</td>
                  <td className="py-3 pr-5 text-slate-600">{fmt(c.avg_reach)}</td>
                  <td className="py-3 pr-5 text-slate-600">{c.avg_er}%</td>
                  <td className="py-3 pr-5 text-slate-600">{fmt(c.avg_saves)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Engagement bar chart by type */}
      {contentTypes?.length > 0 && (
        <div className="stat-tile p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-5">Avg Engagement Rate by Content Type</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={contentTypes} layout="vertical" margin={{ top: 0, right: 20, left: 60, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="media_type" tickFormatter={mediaTypeLabel} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} width={55} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(20,10,38,0.94)', color: '#F8FAFC', fontSize: '12px' }}
                formatter={v => [`${v?.toFixed(2)}%`, 'Avg ER']}
                labelFormatter={mediaTypeLabel}
              />
              <Bar dataKey="avg_engagement_rate" name="Avg ER %" fill="#7c3aed" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

// ============================================================
// TAB: RECOMMENDATIONS
// ============================================================

function RecommendationsTab({ insights, loading, onGenerateIdeas, ideasLoading, ideas }) {
  if (loading) {
    return <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
  }

  if (!insights) {
    return <EmptyState title="No insights yet" description="Sync your Instagram data first to generate AI insights and recommendations." />
  }

  return (
    <div className="space-y-6">
      {/* Account trend */}
      {insights.account_trend && (
        <div className="flex items-start gap-3 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3">
          <SparklesIcon className="h-5 w-5 shrink-0 text-violet-500 mt-0.5" />
          <p className="text-sm font-medium text-violet-800">{insights.account_trend}</p>
        </div>
      )}

      {/* AI Insights */}
      {insights.insights?.length > 0 && (
        <div className="stat-tile p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">What We're Seeing</h3>
          <div className="space-y-4">
            {insights.insights.map((ins, i) => (
              <div key={i} className="flex gap-3 rounded-xl border border-glass/35 bg-white/35 p-4 backdrop-blur-md">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                  {i + 1}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{ins.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{ins.description}</p>
                  {ins.metric && (
                    <span className="mt-2 inline-block rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                      {ins.metric}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {insights.recommendations?.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Recommended Content</h3>
          {insights.recommendations.map((rec, i) => (
            <div key={i} className="stat-tile p-5">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{rec.emoji}</span>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-900">{rec.content_type}</h4>
                  <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    {rec.metric_highlight}
                  </span>
                  <p className="mt-2 text-sm text-slate-600">{rec.reason}</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="glass-panel-subtle rounded-xl p-3">
                      <p className="text-xs font-semibold text-slate-500 mb-1">Suggested Format</p>
                      <p className="text-xs text-slate-700">{rec.suggested_format}</p>
                    </div>
                    <div className="glass-panel-subtle rounded-xl p-3">
                      <p className="text-xs font-semibold text-slate-500 mb-1">Frequency</p>
                      <p className="text-xs text-slate-700">{rec.suggested_frequency}</p>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl border border-violet-200/50 bg-violet-50/50 p-3 backdrop-blur-md">
                    <p className="text-xs font-semibold text-violet-700 mb-1">💡 Example Idea</p>
                    <p className="text-xs text-violet-800">{rec.example_idea}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Generate Ideas button */}
      <div className="glass-panel rounded-[24px] p-6 text-center">
        <LightbulbIcon className="mx-auto h-8 w-8 text-amber-400 mb-3" />
        <h3 className="text-sm font-bold text-slate-900 mb-1">Generate Content Ideas</h3>
        <p className="text-xs text-slate-500 mb-4">AI creates specific post ideas based on your best-performing content patterns.</p>
        <button
          onClick={onGenerateIdeas}
          disabled={ideasLoading}
              className="btn-glass-primary px-5 py-2.5 text-sm disabled:opacity-60"
        >
          {ideasLoading ? (
            <><span className="animate-spin">◌</span> Generating…</>
          ) : (
            <><LightbulbIcon className="h-4 w-4" /> Generate Ideas</>
          )}
        </button>
      </div>

      {/* Ideas list */}
      {ideas?.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Your Content Ideas</h3>
          {ideas.map((idea, i) => (
            <div key={i} className="stat-tile p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{idea.format}</p>
                  <h4 className="text-sm font-bold text-slate-900 mt-0.5">"{idea.title}"</h4>
                </div>
                <span className="shrink-0 rounded-lg bg-violet-50 px-2 py-1 text-xs font-medium text-violet-700">Idea {i + 1}</span>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">🎣 Hook</p>
                  <p className="text-xs text-slate-700 italic">"{idea.hook}"</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">📝 Concept</p>
                  <p className="text-xs text-slate-700">{idea.concept}</p>
                </div>
                <div className="glass-panel-subtle rounded-xl p-3">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Suggested Caption</p>
                  <p className="text-xs text-slate-700">{idea.suggested_caption}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {idea.hashtags?.map(h => (
                    <span key={h} className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">#{h.replace(/^#/, '')}</span>
                  ))}
                </div>
                <p className="text-xs text-slate-500"><span className="font-semibold text-slate-600">CTA:</span> {idea.cta}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [syncing, setSyncing] = useState(false)
  const [syncMsg, setSyncMsg] = useState(null)
  const [syncError, setSyncError] = useState(null)

  // Data
  const [overview, setOverview] = useState(null)
  const [posts, setPosts] = useState(null)
  const [contentTypes, setContentTypes] = useState(null)
  const [insights, setInsights] = useState(null)
  const [ideas, setIdeas] = useState(null)

  // Loading per section
  const [loadingOverview, setLoadingOverview] = useState(true)
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [loadingInsights, setLoadingInsights] = useState(false)
  const [loadingIdeas, setLoadingIdeas] = useState(false)

  const [globalError, setGlobalError] = useState(null)

  // ── Load on mount ──────────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoadingOverview(true)
    setLoadingPosts(true)
    setGlobalError(null)
    try {
      const [ov, ps, ct] = await Promise.all([
        getAnalyticsOverview(),
        getAnalyticsPosts(50),
        getContentTypePerformance(),
      ])
      setOverview(ov)
      setPosts(ps.posts || [])
      setContentTypes(ct.content_types || [])
    } catch (err) {
      setGlobalError(err.message)
    } finally {
      setLoadingOverview(false)
      setLoadingPosts(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // ── Lazy-load insights when tab is opened ─────────────────
  useEffect(() => {
    if (activeTab === 'recommendations' && !insights && !loadingInsights) {
      setLoadingInsights(true)
      getAIInsights()
        .then(d => setInsights(d))
        .catch(err => setGlobalError(err.message))
        .finally(() => setLoadingInsights(false))
    }
  }, [activeTab, insights, loadingInsights])

  // ── Sync ──────────────────────────────────────────────────
  const handleSync = async () => {
    setSyncing(true)
    setSyncMsg(null)
    setSyncError(null)
    try {
      const result = await syncInstagramData()
      setSyncMsg(result.message)
      // Refresh data after sync
      await loadData()
      // Reset insights so they regenerate
      setInsights(null)
    } catch (err) {
      setSyncError(err.message)
    } finally {
      setSyncing(false)
    }
  }

  // ── Ideas ─────────────────────────────────────────────────
  const handleGenerateIdeas = async () => {
    setLoadingIdeas(true)
    try {
      const result = await generateContentIdeas()
      setIdeas(result.ideas || [])
    } catch (err) {
      setGlobalError(err.message)
    } finally {
      setLoadingIdeas(false)
    }
  }

  return (
    <div className="page-analytics space-y-6 pb-12">
      {/* ── Page Header ─────────────────────────────────────── */}
      <div className="hero-glass flex flex-col gap-4 p-6 sm:p-8 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-violet)]">Instagram Performance</p>
          <h1 className="mt-1.5 text-[24px] font-bold leading-tight tracking-[-0.03em] text-slate-900 sm:text-[28px]">Analytics & Content Intelligence</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Real Instagram insights from your connected account — synced data, AI categorization, and actionable recommendations.
          </p>
          <div className="stat-line">
            <div className="stat-line-item">
              <span className="label">Account</span>
              <span className="value text-base sm:text-lg">Connected</span>
            </div>
            <div className="stat-line-item">
              <span className="label">Posts</span>
              <span className="value">{posts?.length ?? 0}</span>
            </div>
            <div className="stat-line-item">
              <span className="label">Window</span>
              <span className="value text-base sm:text-lg">Live</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {overview?.last_synced && (
            <span className="pill-glass !py-2 !text-xs">
              Last synced: <span className="ml-1 font-bold text-slate-800">{fmtLastSynced(overview.last_synced)}</span>
            </span>
          )}
          <button
            onClick={handleSync}
            disabled={syncing}
            className="btn-glass-primary disabled:opacity-60"
          >
            <RefreshIcon className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing…' : 'Sync Instagram Data'}
          </button>
        </div>
      </div>

      {/* ── Sync message / error ────────────────────────────── */}
      {syncMsg && (
        <div className="flex items-start gap-3 glass-panel rounded-2xl !border-emerald-200/60 px-4 py-3 text-sm text-emerald-800">
          <span>✓</span> {syncMsg}
          <button className="ml-auto text-emerald-400 hover:text-emerald-600" onClick={() => setSyncMsg(null)}>✕</button>
        </div>
      )}
      {syncError && <ErrorBanner message={syncError} onDismiss={() => setSyncError(null)} />}
      {globalError && <ErrorBanner message={globalError} onDismiss={() => setGlobalError(null)} />}

      {/* ── Tab bar (docks under floating header) ───────────── */}
      <div className="tool-nav-dock">
        <div className="tool-nav-scroll" role="tablist" aria-label="Analytics views">
          <div className="tabs-glass">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`analytics-tab-${id}`}
                aria-selected={activeTab === id}
                aria-controls="analytics-tab-panel"
                onClick={() => setActiveTab(id)}
                className={`flex shrink-0 items-center gap-2 px-4 py-2 text-sm font-semibold transition ${activeTab === id ? 'active' : ''}`}
              >
                <Icon className="h-4 w-4 glass-text-primary" aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab content ─────────────────────────────────────── */}
      <div id="analytics-tab-panel" role="tabpanel" aria-labelledby={`analytics-tab-${activeTab}`} key={activeTab} className="panel-enter">
      {activeTab === 'overview' && (
        <OverviewTab overview={overview} posts={posts} contentTypes={contentTypes} loading={loadingOverview} />
      )}
      {activeTab === 'posts' && (
        <PostsTab posts={posts} loading={loadingPosts} />
      )}
      {activeTab === 'insights' && (
        <ContentInsightsTab posts={posts} contentTypes={contentTypes} loading={loadingPosts} />
      )}
      {activeTab === 'recommendations' && (
        <RecommendationsTab
          insights={insights}
          loading={loadingInsights}
          onGenerateIdeas={handleGenerateIdeas}
          ideasLoading={loadingIdeas}
          ideas={ideas}
        />
      )}
      </div>
    </div>
  )
}