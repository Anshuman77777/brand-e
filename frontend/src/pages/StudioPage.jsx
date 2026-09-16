import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  generateCaption,
  generateContentCalendar,
  generateHashtags,
  generateImagePrompt,
  generateMarketingAdvice,
  generatePostIdeas,
  getStudioStatus,
} from '../services/studioService'
import {
  getInstagramStatus,
  publishToInstagram,
  uploadImage as uploadImageToBackend,
} from '../services/instagramService'
import StoryGeneratorTab from '../components/studio/StoryGeneratorTab'
import supabase from '../services/supabaseClient'


// ============================================================
// ICON COMPONENTS
// ============================================================

function SparklesIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3l1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4L12 3z" />
      <path d="M19 14l.7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14z" />
    </svg>
  )
}

function LightbulbIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M9 21h6M12 3a6 6 0 016 6c0 2.4-1.2 4.5-3 5.7V18H9v-3.3A6 6 0 016 9a6 6 0 016-6z" />
    </svg>
  )
}

function PenIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function HashIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18" />
    </svg>
  )
}

function BotIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v4" />
      <path d="M8 16h.01M16 16h.01" />
    </svg>
  )
}

function CalendarIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  )
}

function ImageIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  )
}

function CopyIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </svg>
  )
}

function RefreshIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M1 4v6h6" />
      <path d="M23 20v-6h-6" />
      <path d="M20.49 9A9 9 0 005.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 013.51 15" />
    </svg>
  )
}

function SendIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M22 2L11 13" />
      <path d="M22 2L15 22l-4-9-9-4 20-7z" />
    </svg>
  )
}

function ChevronDownIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function CheckIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12l4 4L19 6" />
    </svg>
  )
}

function AlertIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  )
}

function ArrowRightIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  )
}

function UploadCloudIcon({ className = 'h-8 w-8' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
    </svg>
  )
}

function InstagramIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  )
}

function RocketIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2l2.5-2.5-5-5L4.5 16.5z" />
      <path d="M12 18l4-4" />
      <path d="M4 8l4-4" />
      <path d="M5 11l8-8 8 8-8 8-8-8z" />
      <path d="M12 2s4 0 7 3-3 7-3 7H8s-6-4-3-7 7-3 7-3z" />
      <circle cx="12" cy="9" r="2" />
    </svg>
  )
}

function XCircleIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" />
      <path d="M15 9l-6 6M9 9l6 6" />
    </svg>
  )
}

function ExternalLinkIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}


// ============================================================
// UTILITY HOOKS & HELPERS
// ============================================================

function useCopyToClipboard() {
  const [copied, setCopied] = useState(null)
  const copy = useCallback((text, id = 'default') => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    })
  }, [])
  return { copy, copied }
}

const BRAND_TONES = ['Professional', 'Casual & Friendly', 'Luxury & Premium', 'Playful & Fun', 'Bold & Edgy', 'Inspirational', 'Educational', 'Minimalist']
const PLATFORMS = ['Instagram', 'Facebook', 'LinkedIn', 'TikTok', 'Twitter/X', 'Pinterest', 'YouTube']
const IMAGE_PLATFORMS = ['Instagram Post', 'Instagram Reel Cover', 'Instagram Story', 'Facebook Post', 'LinkedIn Post', 'Twitter/X Post', 'Pinterest']
const FORMAT_COLORS = {
  'Reel': 'bg-pink-50 text-pink-700 border-pink-200',
  'Carousel': 'bg-blue-50 text-blue-700 border-blue-200',
  'Image Post': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Story': 'bg-amber-50 text-amber-700 border-amber-200',
  'Poll': 'bg-purple-50 text-purple-700 border-purple-200',
  'Educational Post': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  'Promotional Post': 'bg-red-50 text-red-700 border-red-200',
  'Behind-the-Scenes': 'bg-orange-50 text-orange-700 border-orange-200',
  'Testimonial': 'bg-teal-50 text-teal-700 border-teal-200',
  'Product Showcase': 'bg-violet-50 text-violet-700 border-violet-200',
}

function formatBadgeClass(format) {
  return FORMAT_COLORS[format] || 'bg-slate-50 text-slate-700 border-slate-200'
}

// ============================================================
// SHARED SUB-COMPONENTS
// ============================================================

function LoadingDots({ message }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative">
        <div className="h-14 w-14 rounded-full border-4 border-violet-100 border-t-violet-600 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <SparklesIcon className="h-5 w-5 text-violet-400" />
        </div>
      </div>
      <p className="text-sm font-medium text-slate-500 animate-pulse">{message}</p>
    </div>
  )
}

function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
      <AlertIcon className="h-5 w-5 shrink-0 mt-0.5 text-red-500" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold">Something went wrong</p>
        <p className="mt-0.5 text-red-600">{message}</p>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 text-red-400 hover:text-red-600 transition-colors text-lg leading-none">×</button>
      )}
    </div>
  )
}

function InfoBanner({ message }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
      <AlertIcon className="h-5 w-5 shrink-0 mt-0.5 text-blue-500" />
      <p>{message}</p>
    </div>
  )
}

function CopyButton({ text, id, label = 'Copy' }) {
  const { copy, copied } = useCopyToClipboard()
  const isCopied = copied === id
  return (
    <button
      onClick={() => copy(text, id)}
      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
        isCopied
          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
      }`}
    >
      {isCopied ? <CheckIcon /> : <CopyIcon />}
      {isCopied ? 'Copied!' : label}
    </button>
  )
}

// ============================================================
// BUSINESS CONTEXT FORM
// ============================================================

const DEFAULT_CONTEXT = {
  business_name: '',
  category: '',
  category_id: null,
  product_service: '',
  description: '',
  target_audience: '',
  location: '',
  brand_tone: 'Professional',
  platform: 'Instagram',
  marketing_objective: '',
}

function BusinessContextForm({ context, onChange, collapsed, onToggle, userId }) {
  const isComplete = context.category && context.product_service

  // ---- dropdown data ----
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loadingCats, setLoadingCats] = useState(false)
  const [loadingProds, setLoadingProds] = useState(false)

  // "Add new" inline input states
  const [addingCategory, setAddingCategory] = useState(false)
  const [addingProduct, setAddingProduct] = useState(false)

  // Silently fetch user_data (name, location, target_audience) on mount
  useEffect(() => {
    if (!userId) return
    supabase
      .from('user_data')
      .select('name, location, target_audience')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return
        onChange(prev => ({
          ...prev,
          business_name:   data.name            || prev.business_name,
          location:        data.location        || prev.location,
          target_audience: data.target_audience || prev.target_audience,
        }))
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  // Load categories
  useEffect(() => {
    setLoadingCats(true)
    supabase
      .from('product_categories')
      .select('id, name')
      .order('name')
      .then(({ data }) => {
        setCategories(data || [])
        setLoadingCats(false)
      })
  }, [])

  // Load products filtered by selected category (or all if none)
  useEffect(() => {
    setLoadingProds(true)
    const query = supabase.from('products').select('id, name, category_id').order('name')
    const filtered = context.category_id ? query.eq('category_id', context.category_id) : query
    filtered.then(({ data }) => {
      setProducts(data || [])
      setLoadingProds(false)
    })
  }, [context.category_id])

  function handleCategorySelect(e) {
    const val = e.target.value
    if (val === '__new__') {
      setAddingCategory(true)
      onChange({ ...context, category: '', category_id: null, product_service: '' })
      return
    }
    setAddingCategory(false)
    const cat = categories.find(c => String(c.id) === val)
    onChange({ ...context, category: cat?.name || '', category_id: cat?.id ?? null, product_service: '' })
  }

  function handleProductSelect(e) {
    const val = e.target.value
    if (val === '__new__') {
      setAddingProduct(true)
      onChange({ ...context, product_service: '' })
      return
    }
    setAddingProduct(false)
    const prod = products.find(p => String(p.id) === val)
    onChange({ ...context, product_service: prod?.name || '' })
  }

  const selectClass = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100'
  const inputClass  = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100'

  const selectedCatId = context.category_id
    ? String(context.category_id)
    : (categories.find(c => c.name === context.category)?.id ? String(categories.find(c => c.name === context.category).id) : '')

  const selectedProdId = products.find(p => p.name === context.product_service)?.id
    ? String(products.find(p => p.name === context.product_service).id)
    : ''

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <SparklesIcon className="h-4 w-4" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-slate-900">Content Focus</p>
            <p className="text-xs text-slate-500">
              {isComplete
                ? `${context.category} · ${context.product_service}`
                : 'Pick a category and product to generate content'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isComplete && (
            <span className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Ready
            </span>
          )}
          <ChevronDownIcon className={`h-4 w-4 text-slate-400 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
        </div>
      </button>

      {!collapsed && (
        <div className="border-t border-slate-100 p-5">
          <div className="grid gap-4 sm:grid-cols-2">

            {/* Category dropdown */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Product Category *</label>
              {!addingCategory ? (
                <select
                  value={selectedCatId}
                  onChange={handleCategorySelect}
                  disabled={loadingCats}
                  className={selectClass}
                >
                  <option value="">{loadingCats ? 'Loading…' : 'Select a category'}</option>
                  {categories.map(c => (
                    <option key={c.id} value={String(c.id)}>{c.name}</option>
                  ))}
                  <option value="__new__">＋ Add new category</option>
                </select>
              ) : (
                <div className="flex gap-2">
                  <input
                    autoFocus
                    type="text"
                    placeholder="Type new category…"
                    value={context.category}
                    onChange={e => onChange({ ...context, category: e.target.value, category_id: null })}
                    className={inputClass}
                  />
                  <button
                    onClick={() => setAddingCategory(false)}
                    className="shrink-0 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs text-slate-600 hover:bg-slate-200 transition"
                  >
                    ↩
                  </button>
                </div>
              )}
            </div>

            {/* Product dropdown */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Product / Service *</label>
              {!addingProduct ? (
                <select
                  value={selectedProdId}
                  onChange={handleProductSelect}
                  disabled={loadingProds}
                  className={selectClass}
                >
                  <option value="">{loadingProds ? 'Loading…' : 'Select a product'}</option>
                  {products.map(p => (
                    <option key={p.id} value={String(p.id)}>{p.name}</option>
                  ))}
                  <option value="__new__">＋ Add new product</option>
                </select>
              ) : (
                <div className="flex gap-2">
                  <input
                    autoFocus
                    type="text"
                    placeholder="Type product/service…"
                    value={context.product_service}
                    onChange={e => onChange({ ...context, product_service: e.target.value })}
                    className={inputClass}
                  />
                  <button
                    onClick={() => setAddingProduct(false)}
                    className="shrink-0 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs text-slate-600 hover:bg-slate-200 transition"
                  >
                    ↩
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  )
}





// ============================================================
// TAB 1: CONTENT IDEAS
// ============================================================

function ContentIdeasTab({ context, onSelectIdea }) {
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loadingMsg, setLoadingMsg] = useState('')

  const LOADING_MESSAGES = [
    'Analyzing your brand...',
    'Researching content strategies...',
    'Finding content ideas...',
    'Crafting personalized concepts...',
  ]

  const handleGenerate = async () => {
    if (!context.business_name || !context.category) {
      setError('Please fill in at least Business Name and Category in the Brand Profile above.')
      return
    }
    setLoading(true)
    setError('')
    setIdeas([])

    let msgIdx = 0
    setLoadingMsg(LOADING_MESSAGES[0])
    const msgInterval = setInterval(() => {
      msgIdx = (msgIdx + 1) % LOADING_MESSAGES.length
      setLoadingMsg(LOADING_MESSAGES[msgIdx])
    }, 2200)

    const { data, error: err } = await generatePostIdeas(context)

    clearInterval(msgInterval)
    setLoading(false)

    if (err) {
      setError(err.message)
      return
    }
    setIdeas(data?.ideas || [])
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Trend-Inspired Content Ideas</h3>
          <p className="mt-0.5 text-sm text-slate-500">
            AI generates post ideas tailored specifically to your brand and audience.
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          id="generate-ideas-btn"
          className="flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
        >
          <SparklesIcon className="h-4 w-4" />
          {loading ? 'Generating...' : ideas.length ? 'Regenerate Ideas' : 'Generate Ideas'}
        </button>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {loading && <LoadingDots message={loadingMsg} />}

      {!loading && ideas.length === 0 && (
        <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-violet-500 shadow-sm">
            <LightbulbIcon className="h-7 w-7" />
          </div>
          <h4 className="font-semibold text-slate-800">No ideas generated yet</h4>
          <p className="mt-1 text-sm text-slate-500">
            Fill in your Brand Profile and click <strong>Generate Ideas</strong> to create personalised content strategies.
          </p>
        </div>
      )}

      {!loading && ideas.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            {ideas.length} Trend-Inspired Ideas — tailored for {context.business_name || 'your brand'}
          </p>
          {ideas.map((idea, i) => (
            <IdeaCard key={i} idea={idea} index={i} onSelect={onSelectIdea} />
          ))}
        </div>
      )}
    </div>
  )
}

function IdeaCard({ idea, index, onSelect }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-violet-200 hover:shadow-md overflow-hidden">
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 text-xs font-bold">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h4 className="font-bold text-slate-900">{idea.title}</h4>
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${formatBadgeClass(idea.suggested_format)}`}>
                {idea.suggested_format}
              </span>
            </div>
            <p className="text-sm leading-6 text-slate-600">{idea.content_concept}</p>

            <div className="mt-3 rounded-xl bg-violet-50 px-3.5 py-2.5">
              <p className="text-xs font-semibold text-violet-700 uppercase tracking-wide mb-1">Hook</p>
              <p className="text-sm italic text-violet-800">"{idea.hook}"</p>
            </div>

            {expanded && (
              <div className="mt-3 grid gap-2 sm:grid-cols-3 text-sm">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Audience</p>
                  <p className="text-slate-700">{idea.target_audience}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Objective</p>
                  <p className="text-slate-700">{idea.marketing_objective}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">CTA</p>
                  <p className="text-slate-700">{idea.cta}</p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-3 sm:col-span-3">
                  <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">Why it works</p>
                  <p className="text-emerald-800">{idea.why_it_works}</p>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                onClick={() => setExpanded(e => !e)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                <ChevronDownIcon className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                {expanded ? 'Show Less' : 'More Details'}
              </button>
              <button
                onClick={() => onSelect(idea, 'caption')}
                className="flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                <PenIcon className="h-3.5 w-3.5" />
                Write Caption
              </button>
              <button
                onClick={() => onSelect(idea, 'hashtags')}
                className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <HashIcon className="h-3.5 w-3.5" />
                Hashtags
              </button>
              <button
                onClick={() => onSelect(idea, 'image')}
                className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Image Prompt
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// TAB 2: CAPTION STUDIO
// ============================================================

function CaptionTab({ context, selectedIdea }) {
  const [customConcept, setCustomConcept] = useState('')
  const [caption, setCaption] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { copy, copied } = useCopyToClipboard()

  const activeIdea = selectedIdea || {
    title: customConcept,
    content_concept: customConcept,
    hook: '',
  }

  const handleGenerate = async () => {
    if (!context.business_name) {
      setError('Please fill in your Brand Profile before generating captions.')
      return
    }
    if (!selectedIdea && !customConcept.trim()) {
      setError('Select a post idea from the Content Ideas tab, or type a post concept below.')
      return
    }

    setLoading(true)
    setError('')
    setCaption(null)

    const { data, error: err } = await generateCaption(context, activeIdea)
    setLoading(false)

    if (err) { setError(err.message); return }
    setCaption(data)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Caption Studio</h3>
          <p className="mt-0.5 text-sm text-slate-500">
            Generate captions that match your brand tone, platform, and audience.
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          id="generate-caption-btn"
          className="flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-60"
        >
          <PenIcon className="h-4 w-4" />
          {loading ? 'Writing...' : caption ? 'Regenerate' : 'Write Caption'}
        </button>
      </div>

      {selectedIdea ? (
        <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4">
          <p className="text-xs font-semibold text-violet-600 uppercase tracking-wide mb-1">Selected Idea</p>
          <p className="font-semibold text-slate-900">{selectedIdea.title}</p>
          <p className="mt-1 text-sm text-slate-600">{selectedIdea.content_concept}</p>
        </div>
      ) : (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Post Concept <span className="font-normal text-slate-400">(or select an idea from Content Ideas tab)</span>
          </label>
          <textarea
            rows={3}
            placeholder="Describe your post concept, e.g. 'Morning coffee ritual showcasing our new single-origin Ethiopian blend'..."
            value={customConcept}
            onChange={e => setCustomConcept(e.target.value)}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>
      )}

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      {loading && <LoadingDots message="Writing your caption..." />}

      {!loading && caption && (
        <div className="space-y-4">
          <CaptionBlock
            label="Main Caption"
            color="violet"
            text={caption.main_caption}
            id="main-caption"
            copy={copy}
            copied={copied}
          />
          <CaptionBlock
            label="Alternative Caption"
            color="blue"
            text={caption.alternative_caption}
            id="alt-caption"
            copy={copy}
            copied={copied}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CaptionBlock
              label="Opening Hook"
              color="emerald"
              text={caption.opening_hook}
              id="hook"
              copy={copy}
              copied={copied}
            />
            <CaptionBlock
              label="Call to Action"
              color="amber"
              text={caption.cta}
              id="cta"
              copy={copy}
              copied={copied}
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleGenerate}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RefreshIcon />
              Regenerate
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const CAPTION_COLORS = {
  violet: { bg: 'bg-violet-50', border: 'border-violet-200', label: 'text-violet-600', text: 'text-slate-800' },
  blue: { bg: 'bg-blue-50', border: 'border-blue-200', label: 'text-blue-600', text: 'text-slate-800' },
  emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', label: 'text-emerald-600', text: 'text-slate-800' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', label: 'text-amber-600', text: 'text-slate-800' },
}

function CaptionBlock({ label, color, text, id, copy, copied }) {
  const c = CAPTION_COLORS[color]
  return (
    <div className={`rounded-2xl border ${c.border} ${c.bg} p-4`}>
      <div className="mb-2 flex items-center justify-between">
        <p className={`text-xs font-bold uppercase tracking-wide ${c.label}`}>{label}</p>
        <CopyButton text={text} id={id} />
      </div>
      <p className={`text-sm leading-6 whitespace-pre-wrap ${c.text}`}>{text}</p>
    </div>
  )
}

// ============================================================
// TAB 3: HASHTAG GENERATOR
// ============================================================

function HashtagsTab({ context, selectedIdea }) {
  const [customConcept, setCustomConcept] = useState('')
  const [hashtags, setHashtags] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { copy, copied } = useCopyToClipboard()

  const activeIdea = selectedIdea || {
    title: customConcept,
    content_concept: customConcept,
  }

  const handleGenerate = async () => {
    if (!context.business_name) {
      setError('Please fill in your Brand Profile first.')
      return
    }

    setLoading(true)
    setError('')
    setHashtags(null)

    const { data, error: err } = await generateHashtags(context, activeIdea)
    setLoading(false)

    if (err) { setError(err.message); return }
    setHashtags(data)
  }

  const allHashtags = hashtags
    ? [...(hashtags.high_reach || []), ...(hashtags.niche || []), ...(hashtags.low_competition || []), ...(hashtags.location || [])]
    : []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Hashtag Generator</h3>
          <p className="mt-0.5 text-sm text-slate-500">
            Strategically grouped hashtags relevant to your business and post.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hashtags && <CopyButton text={allHashtags.join(' ')} id="all-hashtags" label="Copy All" />}
          <button
            onClick={handleGenerate}
            disabled={loading}
            id="generate-hashtags-btn"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-60"
          >
            <HashIcon className="h-4 w-4" />
            {loading ? 'Finding...' : hashtags ? 'Regenerate' : 'Find Hashtags'}
          </button>
        </div>
      </div>

      {selectedIdea ? (
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-3.5">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-0.5">For Post</p>
          <p className="text-sm font-semibold text-slate-800">{selectedIdea.title}</p>
        </div>
      ) : (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">Post Topic</label>
          <input
            type="text"
            placeholder="e.g. New product launch, Morning routine, Behind-the-scenes..."
            value={customConcept}
            onChange={e => setCustomConcept(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>
      )}

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      {loading && <LoadingDots message="Finding relevant hashtags..." />}

      {!loading && hashtags && (
        <div className="grid gap-4 sm:grid-cols-2">
          <HashtagGroup
            label="High Reach"
            description="Broad hashtags with large audiences"
            tags={hashtags.high_reach}
            color="violet"
            copy={copy}
            copied={copied}
            groupId="high-reach"
          />
          <HashtagGroup
            label="Niche"
            description="Industry-specific hashtags"
            tags={hashtags.niche}
            color="blue"
            copy={copy}
            copied={copied}
            groupId="niche"
          />
          <HashtagGroup
            label="Low Competition"
            description="Specific audience-focused hashtags"
            tags={hashtags.low_competition}
            color="emerald"
            copy={copy}
            copied={copied}
            groupId="low-comp"
          />
          {hashtags.location?.length > 0 && (
            <HashtagGroup
              label="Location"
              description={`Specific to ${context.location || 'your area'}`}
              tags={hashtags.location}
              color="amber"
              copy={copy}
              copied={copied}
              groupId="location"
            />
          )}
        </div>
      )}
    </div>
  )
}

const HASHTAG_COLORS = {
  violet: { border: 'border-violet-200', bg: 'bg-violet-50', label: 'text-violet-700', tag: 'bg-white text-violet-700 border border-violet-200' },
  blue: { border: 'border-blue-200', bg: 'bg-blue-50', label: 'text-blue-700', tag: 'bg-white text-blue-700 border border-blue-200' },
  emerald: { border: 'border-emerald-200', bg: 'bg-emerald-50', label: 'text-emerald-700', tag: 'bg-white text-emerald-700 border border-emerald-200' },
  amber: { border: 'border-amber-200', bg: 'bg-amber-50', label: 'text-amber-700', tag: 'bg-white text-amber-700 border border-amber-200' },
}

function HashtagGroup({ label, description, tags, color, copy, copied, groupId }) {
  const c = HASHTAG_COLORS[color]
  const text = tags.join(' ')

  return (
    <div className={`rounded-2xl border ${c.border} ${c.bg} p-4`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <p className={`text-sm font-bold ${c.label}`}>{label}</p>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
        <CopyButton text={text} id={groupId} label="Copy Group" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag, i) => (
          <button
            key={i}
            onClick={() => copy(tag, `${groupId}-${i}`)}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${c.tag} ${copied === `${groupId}-${i}` ? 'opacity-60' : ''}`}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  )
}

// ============================================================
// TAB 4: AI MARKETING ASSISTANT
// ============================================================

const QUICK_PROMPTS = [
  'What should I post this week?',
  'Give me 5 Reel ideas for my brand',
  'How can I increase engagement?',
  'Create a campaign for my new product launch',
  'What content formats work best for my audience?',
  'Give me a 7-day content strategy',
  'How do I grow my followers organically?',
  'What are the best posting times for my platform?',
]

function AssistantTab({ context }) {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleAsk = async (q) => {
    const text = (q || question).trim()
    if (!text) return
    if (!context.business_name) {
      setError('Please fill in your Brand Profile so the AI can give personalised advice.')
      return
    }

    setMessages(prev => [...prev, { role: 'user', text }])
    setQuestion('')
    setLoading(true)
    setError('')

    const { data, error: err } = await generateMarketingAdvice(context, text)
    setLoading(false)

    if (err) {
      setError(err.message)
      return
    }
    setMessages(prev => [...prev, { role: 'assistant', text: data.answer }])
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-bold text-slate-900">AI Marketing Assistant</h3>
        <p className="mt-0.5 text-sm text-slate-500">
          Your business-specific marketing advisor. Powered by your brand profile.
        </p>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {messages.length === 0 && !loading && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">Quick Prompts</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((p, i) => (
              <button
                key={i}
                onClick={() => handleAsk(p)}
                className="rounded-full border border-violet-200 bg-white px-3.5 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-50 hover:border-violet-300"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {(messages.length > 0 || loading) && (
        <div className="max-h-[520px] overflow-y-auto space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          {messages.map((msg, i) => (
            <ChatMessage key={i} message={msg} />
          ))}
          {loading && (
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <div className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="italic">Thinking...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {messages.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.slice(0, 4).map((p, i) => (
            <button
              key={i}
              onClick={() => handleAsk(p)}
              className="rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        <textarea
          rows={2}
          placeholder={`Ask anything about marketing ${context.business_name ? `for ${context.business_name}` : 'for your brand'}...`}
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleAsk()
            }
          }}
          className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
        />
        <button
          onClick={() => handleAsk()}
          disabled={loading || !question.trim()}
          id="assistant-send-btn"
          className="flex h-full items-center gap-2 self-end rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-50"
        >
          <SendIcon />
          <span className="hidden sm:inline">Send</span>
        </button>
      </div>
    </div>
  )
}

function ChatMessage({ message }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
        isUser
          ? 'bg-violet-600 text-white'
          : 'bg-slate-100 text-slate-600'
      }`}>
        {isUser ? 'You' : <BotIcon className="h-4 w-4" />}
      </div>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
        isUser
          ? 'bg-violet-600 text-white rounded-tr-sm'
          : 'bg-slate-50 border border-slate-200 text-slate-700 rounded-tl-sm'
      }`}>
        <p className="whitespace-pre-wrap">{message.text}</p>
      </div>
    </div>
  )
}

// ============================================================
// TAB 5: CONTENT CALENDAR
// ============================================================

function CalendarTab({ context }) {
  const [days, setDays] = useState(7)
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savedEntries, setSavedEntries] = useState(new Set())

  const LOADING_MESSAGES = [
    'Creating your content calendar...',
    'Planning your content strategy...',
    'Building post schedule...',
    'Crafting daily content...',
  ]
  const [loadingMsg, setLoadingMsg] = useState('')

  const handleGenerate = async () => {
    if (!context.business_name) {
      setError('Please fill in your Brand Profile first.')
      return
    }

    setLoading(true)
    setError('')
    setEntries([])

    let msgIdx = 0
    setLoadingMsg(LOADING_MESSAGES[0])
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % LOADING_MESSAGES.length
      setLoadingMsg(LOADING_MESSAGES[msgIdx])
    }, 3000)

    const { data, error: err } = await generateContentCalendar(context, days)
    clearInterval(interval)
    setLoading(false)

    if (err) { setError(err.message); return }
    setEntries(data?.entries || [])
  }

  const toggleSave = (i) => {
    setSavedEntries(prev => {
      const next = new Set(prev)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Content Calendar</h3>
          <p className="mt-0.5 text-sm text-slate-500">
            AI-generated day-by-day posting schedule with captions and hashtags.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-xl border border-slate-200 bg-white overflow-hidden">
            {[7, 14, 30].map(d => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-4 py-2 text-sm font-semibold transition ${
                  days === d
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading}
            id="generate-calendar-btn"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-60"
          >
            <CalendarIcon className="h-4 w-4" />
            {loading ? 'Generating...' : entries.length ? 'Regenerate' : 'Generate'}
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      {loading && <LoadingDots message={loadingMsg} />}

      {!loading && entries.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
            <CalendarIcon className="h-7 w-7" />
          </div>
          <h4 className="font-semibold text-slate-800">No calendar generated yet</h4>
          <p className="mt-1 text-sm text-slate-500">Select a duration and click Generate to create your content schedule.</p>
        </div>
      )}

      {!loading && entries.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            {entries.length}-Day Content Plan · {context.platform}
          </p>
          {entries.map((entry, i) => (
            <CalendarEntryCard
              key={i}
              entry={entry}
              saved={savedEntries.has(i)}
              onToggleSave={() => toggleSave(i)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function CalendarEntryCard({ entry, saved, onToggleSave }) {
  const [expanded, setExpanded] = useState(false)
  const { copy, copied } = useCopyToClipboard()

  return (
    <div className={`rounded-2xl border bg-white shadow-sm overflow-hidden transition ${saved ? 'border-emerald-300' : 'border-slate-200'}`}>
      <div className="flex items-center gap-4 p-4">
        <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-violet-50 text-center">
          <span className="text-xs font-bold text-violet-600">{entry.date_label?.split('—')[0]?.trim() || `D${entry.day}`}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${formatBadgeClass(entry.content_type)}`}>
              {entry.content_type}
            </span>
            <span className="text-xs text-slate-500">{entry.platform}</span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500">{entry.suggested_posting_time}</span>
          </div>
          <p className="mt-1 font-semibold text-slate-900 truncate">{entry.topic}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-600">
              <CheckIcon className="h-3 w-3" /> Saved
            </span>
          )}
          <button
            onClick={onToggleSave}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              saved
                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {saved ? 'Unsave' : 'Save'}
          </button>
          <button
            onClick={() => setExpanded(e => !e)}
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 transition hover:bg-slate-100"
          >
            <ChevronDownIcon className={`h-4 w-4 text-slate-500 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 p-4 space-y-4">
          <div className="rounded-xl bg-violet-50 p-3">
            <p className="text-xs font-bold text-violet-600 uppercase tracking-wide mb-1">Hook</p>
            <p className="text-sm italic text-violet-800">"{entry.hook}"</p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Caption</p>
              <CopyButton text={entry.caption} id={`cal-caption-${entry.day}`} />
            </div>
            <p className="text-sm leading-6 text-slate-700 whitespace-pre-wrap">{entry.caption}</p>
          </div>

          {entry.hashtags?.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Hashtags</p>
                <CopyButton text={entry.hashtags.join(' ')} id={`cal-tags-${entry.day}`} label="Copy Tags" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {entry.hashtags.map((tag, j) => (
                  <button
                    key={j}
                    onClick={() => copy(tag, `cal-tag-${entry.day}-${j}`)}
                    className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200 transition"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl bg-amber-50 p-3">
            <p className="text-xs font-bold text-amber-600 uppercase tracking-wide mb-1">CTA</p>
            <p className="text-sm text-amber-800">{entry.cta}</p>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// TAB 6: IMAGE TOOLS
// ============================================================

function ImageToolsTab({ context, selectedIdea }) {
  const [customConcept, setCustomConcept] = useState('')
  const [platform, setPlatform] = useState('Instagram Post')
  const [visualStyle, setVisualStyle] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { copy, copied } = useCopyToClipboard()

  const activeIdea = selectedIdea || {
    title: customConcept,
    content_concept: customConcept,
  }

  const handleGenerate = async () => {
    if (!context.business_name) {
      setError('Please fill in your Brand Profile first.')
      return
    }
    if (!selectedIdea && !customConcept.trim()) {
      setError('Describe what the image should show, or select a post idea from Content Ideas.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    const { data, error: err } = await generateImagePrompt(context, activeIdea, platform, visualStyle)
    setLoading(false)

    if (err) { setError(err.message); return }
    setResult(data)
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-bold text-slate-900">Image Prompt Generator</h3>
        <p className="mt-0.5 text-sm text-slate-500">
          Generate professional image prompts ready for any AI image generator.
        </p>
      </div>

      <InfoBanner message="Image generation is not configured yet. You can still generate and copy the AI image prompt to use with Midjourney, DALL-E, Stable Diffusion, or any other tool." />

      {selectedIdea ? (
        <div className="rounded-2xl border border-violet-200 bg-violet-50 p-3.5">
          <p className="text-xs font-semibold text-violet-600 uppercase tracking-wide mb-0.5">Selected Idea</p>
          <p className="text-sm font-semibold text-slate-800">{selectedIdea.title}</p>
        </div>
      ) : (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">Image Subject / Concept</label>
          <textarea
            rows={2}
            placeholder="e.g. Barista crafting latte art, luxury coffee setup on marble table..."
            value={customConcept}
            onChange={e => setCustomConcept(e.target.value)}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">Target Platform</label>
          <select
            value={platform}
            onChange={e => setPlatform(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
          >
            {IMAGE_PLATFORMS.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">Visual Style <span className="font-normal text-slate-400">(optional)</span></label>
          <input
            type="text"
            placeholder="e.g. Dark moody, bright & airy, minimalist..."
            value={visualStyle}
            onChange={e => setVisualStyle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleGenerate}
          disabled={loading}
          id="generate-image-prompt-btn"
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-60"
        >
          <ImageIcon className="h-4 w-4" />
          {loading ? 'Generating...' : result ? 'Regenerate Prompt' : 'Generate Image Prompt'}
        </button>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError('')} />
      {loading && <LoadingDots message="Creating your image prompt..." />}

      {!loading && result && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-violet-700">AI Image Prompt</p>
                <p className="text-xs text-violet-500">Aspect Ratio: {result.aspect_ratio} · {platform}</p>
              </div>
              <CopyButton text={result.image_prompt} id="img-prompt" label="Copy Prompt" />
            </div>
            <p className="text-sm leading-7 text-slate-700 whitespace-pre-wrap">{result.image_prompt}</p>
          </div>

          {result.style_notes && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Style Notes</p>
              <p className="text-sm leading-6 text-slate-600">{result.style_notes}</p>
            </div>
          )}

          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-5 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <ImageIcon className="h-6 w-6" />
            </div>
            <p className="font-semibold text-slate-700">Generate Image</p>
            <p className="mt-1 text-sm text-slate-400">
              Image generation is not configured yet. Copy the prompt above and paste it into{' '}
              <a href="https://midjourney.com" target="_blank" rel="noreferrer" className="text-violet-600 hover:underline">Midjourney</a>,{' '}
              <a href="https://openai.com/dall-e-3" target="_blank" rel="noreferrer" className="text-violet-600 hover:underline">DALL-E</a>, or{' '}
              <a href="https://stability.ai" target="_blank" rel="noreferrer" className="text-violet-600 hover:underline">Stable Diffusion</a>.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              To enable in-app generation: set <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-500">IMAGE_GENERATION_PROVIDER</code> in backend/.env
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// TAB 7: INSTAGRAM POST COMPOSER
// ============================================================

const IG_CAPTION_LIMIT = 2200
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const ACCEPTED_EXT = '.jpg,.jpeg,.png,.webp'

function InstagramComposerTab({ context, selectedIdea }) {
  // ---- image state ----
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [imageDimensions, setImageDimensions] = useState(null)
  const [uploadedUrl, setUploadedUrl] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)

  // ---- caption / hashtags ----
  const [caption, setCaption] = useState('')
  const [hashtagText, setHashtagText] = useState('')
  const [generatingCaption, setGeneratingCaption] = useState(false)
  const [generatingHashtags, setGeneratingHashtags] = useState(false)

  // ---- instagram status / publishing ----
  const [igStatus, setIgStatus] = useState(null)
  const [publishing, setPublishing] = useState(false)
  const [publishSuccess, setPublishSuccess] = useState(null)
  const [publishError, setPublishError] = useState('')
  const [uploadError, setUploadError] = useState('')

  const fileInputRef = useRef(null)

  // Load Instagram configuration status
  useEffect(() => {
    getInstagramStatus().then(({ data }) => {
      if (data) setIgStatus(data)
    })
  }, [])

  // Pre-populate caption/hashtags if an idea is already selected
  useEffect(() => {
    if (selectedIdea && !caption) {
      setCaption(selectedIdea.hook || '')
    }
  }, [selectedIdea])

  // ---- image handling ----
  function processFile(file) {
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Please select a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadError('Image must be smaller than 8 MB.')
      return
    }
    setUploadError('')
    setPublishSuccess(null)
    setPublishError('')
    setImageFile(file)
    setUploadedUrl(null)

    const url = URL.createObjectURL(file)
    setImagePreview(url)

    const img = new window.Image()
    img.onload = () => setImageDimensions({ w: img.naturalWidth, h: img.naturalHeight })
    img.src = url
  }

  function handleFileInput(e) {
    processFile(e.target.files?.[0])
    e.target.value = ''
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragOver(false)
    processFile(e.dataTransfer.files?.[0])
  }

  function handleRemoveImage() {
    setImageFile(null)
    setImagePreview(null)
    setImageDimensions(null)
    setUploadedUrl(null)
    setUploadError('')
    if (imagePreview) URL.revokeObjectURL(imagePreview)
  }

  // ---- upload image to backend/Supabase ----
  async function ensureImageUploaded() {
    if (uploadedUrl) return uploadedUrl
    setUploading(true)
    setUploadError('')
    const { data, error } = await uploadImageToBackend(imageFile)
    setUploading(false)
    if (error) {
      setUploadError(error.message)
      return null
    }
    setUploadedUrl(data.public_url)
    return data.public_url
  }

  // ---- AI caption generation (reuses existing service) ----
  async function handleGenerateCaption() {
    if (!context.business_name) {
      setPublishError('Please fill in your Brand Profile before generating a caption.')
      return
    }
    setGeneratingCaption(true)
    const idea = selectedIdea || { title: '', content_concept: '', hook: '' }
    const { data, error } = await generateCaption(context, idea)
    setGeneratingCaption(false)
    if (error) { setPublishError(error.message); return }
    if (data?.main_caption) {
      setCaption(data.main_caption)
    }
  }

  // ---- AI hashtag generation (reuses existing service) ----
  async function handleGenerateHashtags() {
    if (!context.business_name) {
      setPublishError('Please fill in your Brand Profile before generating hashtags.')
      return
    }
    setGeneratingHashtags(true)
    const idea = selectedIdea || { title: '', content_concept: '' }
    const { data, error } = await generateHashtags(context, idea)
    setGeneratingHashtags(false)
    if (error) { setPublishError(error.message); return }
    if (data) {
      const all = [
        ...(data.high_reach || []),
        ...(data.niche || []),
        ...(data.low_competition || []),
        ...(data.location || []),
      ]
      setHashtagText(all.join(' '))
    }
  }

  // ---- publish ----
  async function handlePublish() {
    if (!imageFile) {
      setPublishError('Please select an image first.')
      return
    }
    setPublishError('')
    setPublishSuccess(null)

    const imageUrl = await ensureImageUploaded()
    if (!imageUrl) return

    const fullCaption = [caption.trim(), hashtagText.trim()].filter(Boolean).join('\n\n')

    setPublishing(true)
    const { data, error } = await publishToInstagram(imageUrl, fullCaption)
    setPublishing(false)

    if (error) {
      setPublishError(error.message)
      return
    }
    setPublishSuccess(data)
  }

  const fullCaption = [caption.trim(), hashtagText.trim()].filter(Boolean).join('\n\n')
  const captionLen = fullCaption.length
  // igStatus===null means still loading — allow attempt (backend will reject if not configured)
  // igStatus.configured===false means explicitly not set up — block
  const igConfigured = igStatus === null || igStatus?.configured === true
  const canPublish = imageFile && !publishing && !uploading && igConfigured

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Post to Instagram</h3>
          <p className="mt-0.5 text-sm text-slate-500">
            Upload an image, write your caption, and publish directly to your Instagram Business account.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {igStatus && (
            <span className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
              igStatus.configured
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${igStatus.configured ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {igStatus.configured ? 'Instagram Connected' : 'Instagram Not Configured'}
            </span>
          )}
          {igStatus?.upload_provider && (
            <span className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
              Storage: <strong className="capitalize">{igStatus.upload_provider}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Instagram account connection warning */}
      {igStatus && !igStatus.configured && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertIcon className="h-5 w-5 shrink-0 mt-0.5 text-amber-500" />
          <div>
            <p className="font-semibold">Instagram account not connected</p>
            <p className="mt-0.5 text-amber-700">
              Connect an Instagram Business or Creator account before publishing.
            </p>
          </div>
        </div>
      )}

      {/* Two-column layout: Composer | Preview */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* ---- LEFT: Composer ---- */}
        <div className="space-y-5">

          {/* Image upload */}
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">Photo</label>

            {!imagePreview ? (
              <div
                onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
                  isDragOver
                    ? 'border-violet-400 bg-violet-50'
                    : 'border-slate-300 bg-slate-50 hover:border-violet-300 hover:bg-violet-50/30'
                }`}
              >
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl transition ${isDragOver ? 'bg-violet-100 text-violet-600' : 'bg-white text-slate-400 shadow-sm'}`}>
                  <UploadCloudIcon className="h-7 w-7" />
                </div>
                <div>
                  <p className="font-semibold text-slate-700">Drag &amp; drop your image here</p>
                  <p className="mt-0.5 text-sm text-slate-400">or</p>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); fileInputRef.current?.click() }}
                    className="mt-2 rounded-xl border border-violet-200 bg-white px-4 py-1.5 text-sm font-semibold text-violet-600 transition hover:bg-violet-50"
                  >
                    Select Photo
                  </button>
                </div>
                <p className="text-xs text-slate-400">JPG, PNG, WEBP · Max 8 MB</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  <img
                    src={imagePreview}
                    alt="Selected"
                    className="max-h-64 w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{imageFile?.name}</p>
                    {imageDimensions && (
                      <p className="text-xs text-slate-400">
                        {imageDimensions.w} × {imageDimensions.h}px ·{' '}
                        {(imageFile.size / 1024).toFixed(0)} KB
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                    >
                      Replace
                    </button>
                    <button
                      onClick={handleRemoveImage}
                      className="flex items-center gap-1 rounded-lg border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      <XCircleIcon />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_EXT}
              className="hidden"
              onChange={handleFileInput}
            />

            {uploadError && (
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                <AlertIcon className="h-4 w-4 shrink-0" />
                {uploadError}
              </div>
            )}
            {uploading && (
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-500" />
                Uploading image...
              </div>
            )}
          </div>

          {/* Caption */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-sm font-bold text-slate-700">Caption</label>
              <button
                onClick={handleGenerateCaption}
                disabled={generatingCaption}
                className="flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50"
              >
                {generatingCaption
                  ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-violet-300 border-t-violet-600" />
                  : <SparklesIcon className="h-3.5 w-3.5" />
                }
                {generatingCaption ? 'Generating...' : 'Generate Caption'}
              </button>
            </div>
            <textarea
              rows={5}
              placeholder="Write your Instagram caption..."
              value={caption}
              onChange={e => setCaption(e.target.value.slice(0, IG_CAPTION_LIMIT))}
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-400">Caption only (hashtags are separate)</span>
              <span className={`font-medium ${captionLen > 1900 ? 'text-red-500' : 'text-slate-400'}`}>
                {captionLen}/{IG_CAPTION_LIMIT}
              </span>
            </div>
          </div>

          {/* Hashtags */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-sm font-bold text-slate-700">Hashtags</label>
              <button
                onClick={handleGenerateHashtags}
                disabled={generatingHashtags}
                className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
              >
                {generatingHashtags
                  ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-blue-300 border-t-blue-600" />
                  : <HashIcon className="h-3.5 w-3.5" />
                }
                {generatingHashtags ? 'Generating...' : 'Generate Hashtags'}
              </button>
            </div>
            <textarea
              rows={3}
              placeholder="#coffee #cafe #coffeelover #weekendvibes"
              value={hashtagText}
              onChange={e => setHashtagText(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />
            <p className="mt-1 text-xs text-slate-400">Edit or add/remove hashtags before publishing.</p>
          </div>

          {/* Error / Success */}
          {publishError && (
            <ErrorBanner message={publishError} onDismiss={() => setPublishError('')} />
          )}

          {publishSuccess && (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <CheckIcon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-emerald-800">Posted to Instagram!</p>
                <p className="mt-0.5 text-sm text-emerald-700">{publishSuccess.message}</p>
                {publishSuccess.permalink && (
                  <a
                    href={publishSuccess.permalink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline"
                  >
                    <ExternalLinkIcon />
                    View on Instagram
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Publish button */}
          <button
            onClick={handlePublish}
            disabled={!canPublish}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:shadow-lg hover:from-violet-700 hover:to-pink-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {publishing || uploading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                {uploading ? 'Uploading image...' : 'Publishing to Instagram...'}
              </>
            ) : (
              <>
                <InstagramIcon className="h-4 w-4" />
                Post to Instagram
              </>
            )}
          </button>

          {!imageFile && (
            <p className="text-center text-xs text-slate-400">Select an image to enable publishing.</p>
          )}
          {!igStatus?.configured && (
            <p className="text-center text-xs text-amber-500">Connect an Instagram account to publish.</p>
          )}
        </div>

        {/* ---- RIGHT: Live Instagram Preview ---- */}
        <div className="lg:sticky lg:top-6">
          <label className="mb-2 block text-sm font-bold text-slate-700">Instagram Preview</label>
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md">

            {/* Account bar */}
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-pink-500 text-xs font-bold text-white">
                {(context.business_name?.[0] || 'B').toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {context.business_name || 'your_business'}
                </p>
                <p className="text-xs text-slate-400">Sponsored</p>
              </div>
              <span className="text-slate-400">•••</span>
            </div>

            {/* Image area */}
            <div className="bg-slate-100">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Instagram preview"
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 text-slate-300">
                  <ImageIcon className="h-12 w-12" />
                  <p className="text-sm font-medium">Your image will appear here</p>
                </div>
              )}
            </div>

            {/* Action bar */}
            <div className="px-4 py-3">
              <div className="mb-3 flex items-center gap-4">
                <svg className="h-6 w-6 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                </svg>
                <svg className="h-6 w-6 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 11.5a8.4 8.4 0 01-8.4 8.5 9 9 0 01-4-.8L3 21l1.8-4.5A8.3 8.3 0 013 11.5 8.5 8.5 0 0112 3a8.5 8.5 0 019 8.5z" />
                </svg>
                <svg className="h-6 w-6 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                <svg className="ml-auto h-6 w-6 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                </svg>
              </div>

              {/* Caption */}
              {(caption || hashtagText) ? (
                <div className="space-y-1.5 text-sm text-slate-800">
                  {caption && (
                    <p className="leading-5">
                      <span className="mr-1 font-bold">{context.business_name || 'your_business'}</span>
                      <span className="whitespace-pre-line">{caption}</span>
                    </p>
                  )}
                  {hashtagText && (
                    <p className="text-xs leading-5 text-blue-500">{hashtagText}</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-300 italic">Your caption will appear here…</p>
              )}

              <p className="mt-2 text-xs text-slate-400">Just now</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// MAIN STUDIO PAGE
// ============================================================

const TABS = [
  { id: 'instagram', label: 'Post to Instagram', Icon: InstagramIcon },
  { id: 'ideas', label: 'Content Ideas', Icon: LightbulbIcon },
  { id: 'caption', label: 'Caption Studio', Icon: PenIcon },
  { id: 'hashtags', label: 'Hashtags', Icon: HashIcon },
  { id: 'assistant', label: 'AI Assistant', Icon: BotIcon },
  { id: 'calendar', label: 'Calendar', Icon: CalendarIcon },
  { id: 'image', label: 'Image Tools', Icon: ImageIcon },
  { id: 'stories', label: 'Stories', Icon: SparklesIcon },
  { id: 'instagram', label: 'Post to Instagram', Icon: InstagramIcon },
]

export default function StudioPage() {
  const { session } = useAuth()
  const userId = session?.user?.id
  const [activeTab, setActiveTab] = useState('instagram')
  const [context, setContext] = useState(DEFAULT_CONTEXT)
  const [contextCollapsed, setContextCollapsed] = useState(true) // collapsed by default since auto-filled
  const [selectedIdea, setSelectedIdea] = useState(null)
  const [status, setStatus] = useState(null)

  // Load studio status (Groq configured?)
  useEffect(() => {
    getStudioStatus().then(({ data }) => {
      if (data) setStatus(data)
    })
  }, [])


  const handleSelectIdea = useCallback((idea, targetTab) => {
    setSelectedIdea(idea)
    setActiveTab(targetTab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <div className="space-y-6 pb-12">

      {/* ===================== PAGE HEADER ===================== */}
      <div>
        <p className="text-sm font-medium text-violet-600">Creative workspace</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">AI Content Studio</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Transform your brand profile into complete social media content — ideas, captions, hashtags, calendars, and image prompts.
        </p>
      </div>

      {/* ===================== GROQ STATUS BANNER ===================== */}
      {status && !status.groq_configured && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertIcon className="h-5 w-5 shrink-0 mt-0.5 text-amber-500" />
          <div>
            <p className="font-semibold">Groq API key not configured</p>
            <p className="mt-0.5 text-amber-700">
              Add your <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">GROQ_API_KEY</code> to{' '}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">backend/.env</code> to enable AI generation.
              Get a free key at{' '}
              <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="font-semibold underline">console.groq.com</a>.
            </p>
          </div>
        </div>
      )}

      {/* ===================== BRAND PROFILE FORM ===================== */}
      <BusinessContextForm
        context={context}
        onChange={setContext}
        collapsed={contextCollapsed}
        onToggle={() => setContextCollapsed(c => !c)}
        userId={userId}
      />

      {/* ===================== CONTENT PIPELINE HINT ===================== */}
      {selectedIdea && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
          <CheckIcon className="h-5 w-5 shrink-0 text-emerald-500" />
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-emerald-800">Idea selected:</span>
            <span className="ml-2 text-emerald-700 truncate">{selectedIdea.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('caption')}
              className="flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-200 transition"
            >
              Caption <ArrowRightIcon className="h-3 w-3" />
            </button>
            <button
              onClick={() => setActiveTab('hashtags')}
              className="flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-200 transition"
            >
              Hashtags <ArrowRightIcon className="h-3 w-3" />
            </button>
            <button
              onClick={() => setSelectedIdea(null)}
              className="text-emerald-500 hover:text-emerald-700 text-lg leading-none"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* ===================== TAB BAR ===================== */}
      <div className="overflow-x-auto">
        <div className="flex min-w-max gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
          {TABS.map(tab => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <tab.Icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===================== TAB CONTENT ===================== */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {activeTab === 'instagram' && (
          <InstagramComposerTab context={context} selectedIdea={selectedIdea} />
        )}
        {activeTab === 'ideas' && (
          <ContentIdeasTab context={context} onSelectIdea={handleSelectIdea} />
        )}
        {activeTab === 'caption' && (
          <CaptionTab context={context} selectedIdea={selectedIdea} />
        )}
        {activeTab === 'hashtags' && (
          <HashtagsTab context={context} selectedIdea={selectedIdea} />
        )}
        {activeTab === 'assistant' && (
          <AssistantTab context={context} />
        )}
        {activeTab === 'calendar' && (
          <CalendarTab context={context} />
        )}
        {activeTab === 'image' && (
          <ImageToolsTab context={context} selectedIdea={selectedIdea} />
        )}
        {activeTab === 'stories' && (
          <StoryGeneratorTab />
        )}
        
      </div>

    </div>
  )
}
