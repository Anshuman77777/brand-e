import { useMemo } from 'react'
import { useAuth } from '../hooks/useAuth'
import useTrendingKeywords from '../hooks/useTrendingKeywords'
import TrendingInstagramPosts from '../components/TrendingInstagramPosts'
import { userPreferences } from '../data/trendingInstagramPosts'

const sourceBreakdown = [
  { name: 'Reddit', count: '1,284', detail: 'Customer discussions, opinions and recommendations', color: 'bg-orange-400' },
  { name: 'Instagram', count: '2,416', detail: 'Captions, comments and product mentions', color: 'bg-pink-500' },
  { name: 'Beauty websites', count: '1,032', detail: 'Articles, launches and beauty trend coverage', color: 'bg-violet-500' },
]

const themes = [
  { name: 'Product Trends', detail: 'Matte finishes and transfer-proof formulas are appearing more often.', change: '+24%', color: 'bg-violet-100 text-violet-700' },
  { name: 'Customer Preferences', detail: 'Lightweight, fragrance-free products lead positive conversations.', change: '+18%', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'Common Complaints', detail: 'Dryness and shade mismatches are the most repeated concerns.', change: '12%', color: 'bg-amber-100 text-amber-700' },
  { name: 'Popular Ingredients', detail: 'Niacinamide, ceramides and hyaluronic acid are frequently mentioned.', change: '+16%', color: 'bg-sky-100 text-sky-700' },
  { name: 'Competitor Mentions', detail: 'Affordable alternatives are being compared with premium brands.', change: '+9%', color: 'bg-rose-100 text-rose-700' },
  { name: 'Rising Topics', detail: 'Sensitive-skin routines are growing across every source.', change: '+31%', color: 'bg-fuchsia-100 text-fuchsia-700' },
]

const evidence = [
  { source: 'Reddit', title: 'Sensitive skin and everyday wear', text: 'People are recommending fragrance-free moisturizers that feel light under makeup, while calling out products that sting or pill.', tag: 'Customer preferences' },
  { source: 'Instagram', title: 'Matte lipstick conversations', text: 'Repeated mentions include comfortable matte finishes, warm nude shades and transfer-proof formulas for long days.', tag: 'Product trends' },
  { source: 'Beauty websites', title: 'The return of matte makeup', text: 'Recent articles are connecting new matte launches with softer textures, inclusive shade ranges and longer wear.', tag: 'Rising topics' },
]

function StatCard({ label, value, detail }) {
  return (
    <div className="glass-panel-subtle rounded-2xl p-5">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  )
}

function SectionHeading({ eyebrow, title, detail }) {
  return (
    <div className="mb-5">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">{eyebrow}</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{title}</h2>
      {detail && <p className="mt-1 text-sm text-slate-500">{detail}</p>}
    </div>
  )
}

export default function ExplorePage() {
  const { session } = useAuth()
  const { keywords, loadingKeywords, keywordError } = useTrendingKeywords(session?.user?.id)
  const keywordLabel = useMemo(() => keywords.length ? keywords.join(', ') : 'Add keywords in Trending', [keywords])

  return (
    <div className="space-y-7">
      <TrendingInstagramPosts
        topics={userPreferences.topics}
        area={userPreferences.area}
        userId={session?.user?.id}
      />

      <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-700 via-indigo-700 to-slate-900 p-6 text-white shadow-[0_22px_70px_-30px_rgba(79,70,229,0.7)] sm:p-8">
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-200">Market intelligence</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Understand what the beauty market is saying.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base">
              The latest collection turns conversations, recommendations and beauty coverage into clear themes for your brand.
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-indigo-200">Latest collection</p>
            <p className="mt-2 text-lg font-semibold">Today, 09:40 AM</p>
            <p className="mt-1 text-xs text-indigo-200">Text collected across 3 sources</p>
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-7">
        <SectionHeading eyebrow="Your listening brief" title="Monitored keywords" detail="The same keywords power your YouTube discovery and this research view." />
        <div className="flex flex-wrap items-center gap-2">
          {loadingKeywords ? <span className="text-sm text-slate-500">Loading keywords...</span> : keywords.length ? keywords.map((keyword) => (
            <span key={keyword} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-sm font-semibold text-violet-700">{keyword}</span>
          )) : <span className="text-sm text-slate-500">{keywordLabel}</span>}
        </div>
        {keywordError && <p className="mt-3 text-xs text-red-600">{keywordError}</p>}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total text collected" value="4,732" detail="Across the latest collection" />
        <StatCard label="Main themes" value="6" detail="Organized for quick decisions" />
        <StatCard label="Sources compared" value="3" detail="Reddit, Instagram and beauty websites" />
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-7">
        <SectionHeading eyebrow="Source breakdown" title="What each platform is saying" detail="Compare the tone and focus of conversations across the latest collection." />
        <div className="grid gap-4 lg:grid-cols-3">
          {sourceBreakdown.map((source) => (
            <div key={source.name} className="rounded-2xl border border-white/70 bg-white/45 p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${source.color}`} />
                  <h3 className="font-semibold text-slate-900">{source.name}</h3>
                </div>
                <span className="text-lg font-bold text-slate-900">{source.count}</span>
              </div>
              <p className="mt-3 text-sm leading-5 text-slate-500">{source.detail}</p>
              <div className="mt-4 h-1.5 rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${source.color}`} style={{ width: source.name === 'Instagram' ? '82%' : source.name === 'Reddit' ? '54%' : '35%' }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-7">
        <SectionHeading eyebrow="Organized themes" title="The patterns worth watching" detail="Each theme leads back to supporting conversations and text evidence." />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {themes.map((theme) => (
            <article key={theme.name} className="rounded-2xl border border-white/70 bg-white/45 p-5 transition hover:-translate-y-0.5 hover:bg-white/70">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-slate-900">{theme.name}</h3>
                <span className={`rounded-full px-2 py-1 text-[11px] font-bold ${theme.color}`}>{theme.change}</span>
              </div>
              <p className="mt-3 text-sm leading-5 text-slate-500">{theme.detail}</p>
              <button type="button" className="mt-4 text-xs font-bold text-violet-700">View supporting text →</button>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-7 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="glass-panel rounded-[28px] p-6 sm:p-7">
          <SectionHeading eyebrow="Topic relationships" title="Sensitive skin" detail="One growing need connects preferences, complaints and product opportunities." />
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            {['Fragrance-free products', 'Lightweight moisturizers', 'Skin irritation complaints', 'Ingredient preferences'].map((topic, index) => (
              <span key={topic} className="flex items-center gap-2">
                <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-2 text-violet-700">{topic}</span>
                {index < 3 && <span className="text-slate-300">→</span>}
              </span>
            ))}
          </div>
          <div className="mt-5 rounded-2xl bg-slate-900 p-5 text-sm leading-6 text-slate-200">
            Supporting conversations from Reddit, Instagram and beauty websites suggest that gentle, uncomplicated routines are becoming a stronger purchase driver.
          </div>
        </div>

        <div className="glass-panel rounded-[28px] p-6 sm:p-7">
          <SectionHeading eyebrow="Key insights" title="What this means for your brand" />
          <ul className="space-y-4 text-sm text-slate-600">
            <li><strong className="text-slate-900">Customers are discussing:</strong> comfortable matte products and sensitive-skin routines.</li>
            <li><strong className="text-slate-900">They want:</strong> lightweight formulas, clear ingredients and reliable wear.</li>
            <li><strong className="text-slate-900">They dislike:</strong> dryness, irritation and unclear shade descriptions.</li>
            <li><strong className="text-slate-900">Topics becoming common:</strong> fragrance-free and transfer-proof products.</li>
          </ul>
        </div>
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-7">
        <SectionHeading eyebrow="Collected text" title="Recent evidence behind the insights" detail="Read the source conversations that shaped the themes above." />
        <div className="space-y-3">
          {evidence.map((item) => (
            <article key={item.title} className="rounded-2xl border border-white/70 bg-white/45 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">{item.source}</p>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{item.tag}</span>
              </div>
              <h3 className="mt-2 font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
