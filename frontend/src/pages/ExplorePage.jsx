import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAuth } from '../hooks/useAuth'
import useTrendingKeywords from '../hooks/useTrendingKeywords'
import TrendingInstagramPosts from '../components/TrendingInstagramPosts'
import { userPreferences } from '../data/trendingInstagramPosts'

const sourceBreakdown = [
  { name: 'Reddit', count: '24', value: 24, detail: 'Customer discussions and recommendations', color: '#f97316' },
  { name: 'Instagram', count: '41', value: 41, detail: 'Captions, comments and product mentions', color: '#ec4899' },
  { name: 'Beauty sites', count: '25', value: 25, detail: 'Articles, launches and trend coverage', color: '#8b5cf6' },
]

const collectionTrend = [
  { day: 'Mon', texts: 8, themes: 3 },
  { day: 'Tue', texts: 11, themes: 4 },
  { day: 'Wed', texts: 10, themes: 4 },
  { day: 'Thu', texts: 14, themes: 5 },
  { day: 'Fri', texts: 12, themes: 5 },
  { day: 'Sat', texts: 16, themes: 6 },
  { day: 'Sun', texts: 19, themes: 6 },
]

const themeDistribution = [
  { name: 'Sensitive skin', value: 31, color: '#14b8a6' },
  { name: 'Matte finishes', value: 24, color: '#8b5cf6' },
  { name: 'Ingredients', value: 18, color: '#38bdf8' },
  { name: 'Shade matching', value: 15, color: '#f59e0b' },
  { name: 'Other signals', value: 12, color: '#f472b6' },
]

const clusters = [
  {
    name: 'Sensitive-skin routines',
    count: '28 texts',
    share: '31%',
    color: 'teal',
    keywords: ['fragrance-free', 'gentle', 'barrier care'],
    summary: 'People want uncomplicated products that feel calm under makeup.',
    snippets: ['“No fragrance, no stinging, and it layers well.”', '“My skin barrier finally feels normal again.”'],
  },
  {
    name: 'Comfortable matte wear',
    count: '22 texts',
    share: '24%',
    color: 'violet',
    keywords: ['transfer-proof', 'soft matte', 'long wear'],
    summary: 'Matte is returning, but comfort is now part of the expectation.',
    snippets: ['“A matte finish that does not make my lips feel dry.”', '“Looking for something that survives a full workday.”'],
  },
  {
    name: 'Ingredient confidence',
    count: '16 texts',
    share: '18%',
    color: 'sky',
    keywords: ['niacinamide', 'ceramides', 'hyaluronic acid'],
    summary: 'Ingredient transparency is helping customers choose between products.',
    snippets: ['“I check the ingredient list before I check the claims.”', '“Ceramides are a must for my daily moisturizer.”'],
  },
]

const clusterDots = [
  { left: '16%', top: '30%', color: '#14b8a6', size: 15 }, { left: '24%', top: '46%', color: '#2dd4bf', size: 9 },
  { left: '30%', top: '26%', color: '#14b8a6', size: 11 }, { left: '35%', top: '52%', color: '#99f6e4', size: 8 },
  { left: '26%', top: '67%', color: '#0f9d8f', size: 13 }, { left: '42%', top: '38%', color: '#2dd4bf', size: 7 },
  { left: '58%', top: '28%', color: '#8b5cf6', size: 13 }, { left: '67%', top: '41%', color: '#a78bfa', size: 8 },
  { left: '74%', top: '25%', color: '#8b5cf6', size: 10 }, { left: '79%', top: '54%', color: '#c4b5fd', size: 7 },
  { left: '64%', top: '65%', color: '#7c3aed', size: 12 }, { left: '52%', top: '57%', color: '#a78bfa', size: 8 },
  { left: '47%', top: '78%', color: '#38bdf8', size: 12 }, { left: '57%', top: '83%', color: '#7dd3fc', size: 8 },
  { left: '70%', top: '77%', color: '#38bdf8', size: 10 }, { left: '38%', top: '84%', color: '#bae6fd', size: 7 },
]

const clusterStyles = {
  teal: { badge: 'bg-teal-100 text-teal-700', dot: 'bg-teal-400', border: 'border-teal-300', soft: 'bg-teal-50/60' },
  violet: { badge: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500', border: 'border-violet-300', soft: 'bg-violet-50/60' },
  sky: { badge: 'bg-sky-100 text-sky-700', dot: 'bg-sky-400', border: 'border-sky-300', soft: 'bg-sky-50/60' },
}

function SectionHeading({ eyebrow, title, detail }) {
  return (
    <div className="mb-5">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-600">{eyebrow}</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{title}</h2>
      {detail && <p className="mt-1 text-sm text-slate-500">{detail}</p>}
    </div>
  )
}

function Metric({ label, value, detail, accent = 'teal' }) {
  return (
    <div className="glass-panel-subtle rounded-2xl p-5">
      <div className={`mb-4 h-2 w-10 rounded-full ${accent === 'violet' ? 'bg-violet-500' : accent === 'pink' ? 'bg-pink-500' : 'bg-teal-500'}`} />
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  )
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-white/80 bg-slate-950 px-3 py-2 text-xs text-white shadow-xl">
      <p className="font-semibold">{label}</p>
      {payload.map((item) => <p key={item.dataKey} className="mt-1 text-slate-300">{item.name}: <strong className="text-white">{item.value}</strong></p>)}
    </div>
  )
}

export default function ExplorePage() {
  const { session } = useAuth()
  const { keywords, loadingKeywords, keywordError } = useTrendingKeywords(session?.user?.id)
  const keywordLabel = useMemo(() => keywords.length ? keywords.join(', ') : 'Add keywords in Trending', [keywords])

  return (
    <div className="space-y-7">
      <TrendingInstagramPosts topics={userPreferences.topics} area={userPreferences.area} userId={session?.user?.id} />

      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-teal-800 via-teal-700 to-slate-950 p-6 text-white shadow-[0_22px_70px_-30px_rgba(15,157,143,0.8)] sm:p-8">
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border-[35px] border-teal-300/10" />
        <div className="absolute -bottom-40 right-24 h-72 w-72 rounded-full border-[18px] border-white/5" />
        <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-teal-300" /> Live text intelligence
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Discover the themes hiding in beauty conversations.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50/80 sm:text-base">
              An unsupervised clustering pass groups similar customer language together, then surfaces the themes your brand should act on.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
              {['Collecting text', 'Embedding language', 'Finding clusters', 'Naming themes'].map((step, index) => (
                <span key={step} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 backdrop-blur">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[10px]">{index + 1}</span>{step}
                </span>
              ))}
            </div>
          </div>
          <div className="min-w-[220px] rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-teal-200">Latest analysis</p>
            <p className="mt-2 text-lg font-semibold">Completed just now</p>
            <div className="mt-3 flex items-center justify-between text-xs text-teal-100/70"><span>Cluster confidence</span><strong className="text-white">91.4%</strong></div>
            <div className="mt-2 h-1.5 rounded-full bg-white/15"><div className="h-full w-[91%] rounded-full bg-teal-300" /></div>
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-7">
        <SectionHeading eyebrow="Your listening brief" title="Monitored keywords" detail="These signals guide collection across discovery and market research." />
        <div className="flex flex-wrap items-center gap-2">
          {loadingKeywords ? <span className="text-sm text-slate-500">Loading keywords...</span> : keywords.length ? keywords.map((keyword) => (
            <span key={keyword} className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-700">{keyword}</span>
          )) : <span className="text-sm text-slate-500">{keywordLabel}</span>}
        </div>
        {keywordError && <p className="mt-3 text-xs text-red-600">{keywordError}</p>}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Metric label="Texts analyzed" value="90" detail="Across the latest collection" />
        <Metric label="Themes found" value="6" detail="From language similarity" accent="violet" />
        <Metric label="Cluster confidence" value="91.4%" detail="Strong separation between themes" accent="pink" />
      </section>

      <section className="grid gap-7 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="glass-panel rounded-[28px] p-6 sm:p-7">
          <SectionHeading eyebrow="Collection momentum" title="More conversations, clearer signals" detail="Text volume and discovered themes over the last seven days." />
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={collectionTrend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <defs><linearGradient id="textFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#14b8a6" stopOpacity={0.35} /><stop offset="100%" stopColor="#14b8a6" stopOpacity={0.02} /></linearGradient></defs>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="texts" name="Texts" stroke="#0f9d8f" strokeWidth={3} fill="url(#textFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-panel rounded-[28px] p-6 sm:p-7">
          <SectionHeading eyebrow="Theme share" title="What people talk about" detail="Share of the clustered text corpus." />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={themeDistribution} layout="vertical" margin={{ top: 0, right: 18, left: 18, bottom: 0 }}>
              <XAxis type="number" domain={[0, 35]} hide />
              <YAxis type="category" dataKey="name" width={95} tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
              <Bar dataKey="value" name="Share %" radius={[0, 8, 8, 0]} barSize={18}>{themeDistribution.map((item) => <Cell key={item.name} fill={item.color} />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-7">
        <SectionHeading eyebrow="Similarity map" title="The conversation naturally forms clusters" detail="Each dot represents a text. Dots closer together use more similar language; color shows the theme the model found." />
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="relative min-h-[330px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-5">
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'linear-gradient(rgba(148,163,184,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,.18) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
            <div className="absolute left-[8%] top-[15%] h-44 w-44 rounded-full bg-teal-400/10 blur-2xl" />
            <div className="absolute left-[48%] top-[12%] h-48 w-48 rounded-full bg-violet-500/10 blur-2xl" />
            <div className="absolute left-[28%] top-[58%] h-36 w-52 rounded-full bg-sky-400/10 blur-2xl" />
            {clusterDots.map((dot, index) => <span key={`${dot.left}-${index}`} className="absolute rounded-full shadow-[0_0_16px_currentColor]" style={{ left: dot.left, top: dot.top, width: dot.size, height: dot.size, backgroundColor: dot.color, color: dot.color }} />)}
            <div className="absolute bottom-4 left-5 flex flex-wrap gap-3 text-[11px] font-semibold text-slate-300">
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-teal-400" />Sensitive skin</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-violet-400" />Matte wear</span>
              <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-sky-400" />Ingredients</span>
            </div>
            <span className="absolute left-[14%] top-[10%] text-[10px] font-bold uppercase tracking-widest text-teal-200/70">Cluster 01</span>
            <span className="absolute left-[58%] top-[9%] text-[10px] font-bold uppercase tracking-widest text-violet-200/70">Cluster 02</span>
            <span className="absolute left-[42%] top-[72%] text-[10px] font-bold uppercase tracking-widest text-sky-200/70">Cluster 03</span>
          </div>
          <div className="space-y-3">
            {clusters.map((cluster) => {
              const style = clusterStyles[cluster.color]
              return <div key={cluster.name} className={`rounded-2xl border ${style.border} ${style.soft} p-4`}>
                <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} /><h3 className="text-sm font-bold text-slate-900">{cluster.name}</h3></div><span className={`rounded-full px-2 py-1 text-[11px] font-bold ${style.badge}`}>{cluster.share}</span></div>
                <p className="mt-2 text-xs text-slate-500">{cluster.count} · {cluster.summary}</p>
              </div>
            })}
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-7">
        <SectionHeading eyebrow="Representative text" title="The words behind the themes" detail="A sample from each cluster makes the model's output easy to validate and act on." />
        <div className="grid gap-4 lg:grid-cols-3">
          {clusters.map((cluster) => {
            const style = clusterStyles[cluster.color]
            return <article key={cluster.name} className="rounded-2xl border border-white/70 bg-white/45 p-5">
              <div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-slate-900">{cluster.name}</h3><span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} /></div>
              <div className="mt-4 space-y-2">{cluster.snippets.map((snippet) => <blockquote key={snippet} className="rounded-xl bg-white/70 px-3 py-2.5 text-sm italic leading-5 text-slate-600">{snippet}</blockquote>)}</div>
              <div className="mt-4 flex flex-wrap gap-1.5">{cluster.keywords.map((keyword) => <span key={keyword} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">#{keyword}</span>)}</div>
            </article>
          })}
        </div>
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-7">
        <SectionHeading eyebrow="Source breakdown" title="Where the signals came from" detail="The model compares language across platforms before grouping similar ideas." />
        <div className="grid gap-4 md:grid-cols-3">
          {sourceBreakdown.map((source) => <div key={source.name} className="rounded-2xl border border-white/70 bg-white/45 p-5">
            <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: source.color }} /><h3 className="font-semibold text-slate-900">{source.name}</h3></div><span className="text-lg font-bold text-slate-900">{source.count}</span></div>
            <p className="mt-3 text-sm leading-5 text-slate-500">{source.detail}</p>
            <div className="mt-4 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${(source.value / 50) * 100}%`, backgroundColor: source.color }} /></div>
          </div>)}
        </div>
      </section>
    </div>
  )
}
