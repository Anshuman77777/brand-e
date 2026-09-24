import { useEffect, useMemo, useRef, useState } from 'react'
import DailyIntelligenceCard from '../components/DailyIntelligenceCard'
import TrendingInstagramPosts from '../components/TrendingInstagramPosts'
import { useAuth } from '../hooks/useAuth'
import {
  createDocument,
  deleteDocument,
  getUserDocuments,
} from '../services/knowledgeService'
import { supabase } from '../services/supabaseClient'
import { userPreferences } from '../data/trendingInstagramPosts'

function FileIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8M8 17h6" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M4 7h16" />
      <path d="M10 11v6M14 11v6" />
      <path d="M6 7l1 14h10l1-14" />
      <path d="M9 7V4h6v3" />
    </svg>
  )
}

function MicIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9" r="1.5" />
      <path d="m3 16 5-5 4 4 2-2 7 6" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.2 1.2" />
      <path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 7 20l1.2-1.2" />
    </svg>
  )
}

function PaperclipIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m21.4 11.6-8.9 8.9a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 1 1-2.8-2.8l8.5-8.5" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  )
}

function SparklesIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m12 3-1.4 5.6L5 10l5.6 1.4L12 17l1.4-5.6L19 10l-5.6-1.4L12 3Z" />
      <path d="m19 16-.7 2.3L16 19l2.3.7L19 22l.7-2.3L22 19l-2.3-.7L19 16Z" />
    </svg>
  )
}

export default function HomePage() {
  const { session } = useAuth()
  const userId = session?.user?.id

  const [documents, setDocuments] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [listeningField, setListeningField] = useState(null)
  const [attachments, setAttachments] = useState([])
  const [documentSearch, setDocumentSearch] = useState('')
  const [inboxOpen, setInboxOpen] = useState(false)
  const [inboxSearch, setInboxSearch] = useState('')
  const [inboxFilter, setInboxFilter] = useState('latest')
  const [inboxStartDate, setInboxStartDate] = useState('')
  const [inboxEndDate, setInboxEndDate] = useState('')
  const [inboxMessages, setInboxMessages] = useState([])
  const [inboxLoading, setInboxLoading] = useState(false)
  const [inboxError, setInboxError] = useState('')
  const [deletingInboxId, setDeletingInboxId] = useState(null)
  const [documentSort, setDocumentSort] = useState('newest')
  const [documentLimit, setDocumentLimit] = useState('all')
  const [documentComposerOpen, setDocumentComposerOpen] = useState(false)
  const recognitionRef = useRef(null)
  const [activeTab, setActiveTab] = useState('workspace')
  const [agentPrompt, setAgentPrompt] = useState('')
  const [instagramBusinessId, setInstagramBusinessId] = useState('')
  const [agentMessages, setAgentMessages] = useState([])
  const [agentThinking, setAgentThinking] = useState(false)
  const [agentError, setAgentError] = useState('')
  const agentChatRef = useRef(null)
  const agentAnimationRef = useRef(null)

  const loadDocuments = async () => {
    if (!userId) return

    setLoading(true)
    setError('')

    const { data, error: fetchError } = await getUserDocuments(userId)

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setDocuments(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadDocuments()
  }, [userId])

  useEffect(() => {
    if (!inboxOpen || !userId) return undefined

    let isCurrent = true

    const loadInboxMessages = async () => {
      setInboxLoading(true)
      setInboxError('')

      let query = supabase
        .from('instagram_inbox')
        .select(`
          id,
          text,
          created_at,
          instagram_users (
            username,
            instagram_user_id
          ),
          instagram_accounts!inner (
            user_id
          )
        `)
        .eq('instagram_accounts.user_id', userId)
        .order('created_at', { ascending: false })

      if (inboxStartDate) {
        query = query.gte('created_at', `${inboxStartDate}T00:00:00`)
      }
      if (inboxEndDate) {
        const endDate = new Date(`${inboxEndDate}T00:00:00`)
        endDate.setDate(endDate.getDate() + 1)
        query = query.lt('created_at', endDate.toISOString())
      }

      const { data, error: fetchError } = await query
      if (!isCurrent) return

      if (fetchError) {
        setInboxError(fetchError.message)
        setInboxMessages([])
      } else {
        setInboxMessages((data || []).map((message) => {
          const instagramUser = Array.isArray(message.instagram_users)
            ? message.instagram_users[0]
            : message.instagram_users
          return {
            ...message,
            username: instagramUser?.username || instagramUser?.instagram_user_id || 'Unknown customer',
          }
        }))
      }
      setInboxLoading(false)
    }

    loadInboxMessages()
    return () => { isCurrent = false }
  }, [inboxEndDate, inboxOpen, inboxStartDate, userId])

  useEffect(() => () => window.clearInterval(agentAnimationRef.current), [])

  useEffect(() => {
    agentChatRef.current?.scrollTo({ top: agentChatRef.current.scrollHeight, behavior: 'smooth' })
  }, [agentMessages, agentThinking])

  const handleAgentSubmit = async (event) => {
    event.preventDefault()
    const prompt = agentPrompt.trim()
    if (!prompt || agentThinking) return
    if (!instagramBusinessId.trim()) {
      setAgentError('Enter an Instagram business ID before testing the agent.')
      return
    }

    const userMessage = { id: crypto.randomUUID(), role: 'user', content: prompt }
    setAgentMessages((current) => [...current, userMessage])
    setAgentPrompt('')
    setAgentError('')
    setAgentThinking(true)

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')
      if (!backendUrl) throw new Error('VITE_BACKEND_DEV is not configured')
      const params = new URLSearchParams({ prompt, instagram_business_id: instagramBusinessId.trim() })
      const response = await fetch(`${backendUrl}/agent/?${params}`)
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.detail || 'The agent could not generate a response.')

      const fullResponse = typeof body?.response === 'string' ? body.response : JSON.stringify(body?.response ?? '')
      const responseId = crypto.randomUUID()
      setAgentMessages((current) => [...current, { id: responseId, role: 'assistant', content: '' }])
      setAgentThinking(false)
      let index = 0
      window.clearInterval(agentAnimationRef.current)
      agentAnimationRef.current = window.setInterval(() => {
        index = Math.min(index + 4, fullResponse.length)
        const content = fullResponse.slice(0, index)
        setAgentMessages((current) => current.map((message) => message.id === responseId ? { ...message, content } : message))
        if (index === fullResponse.length) window.clearInterval(agentAnimationRef.current)
      }, 18)
    } catch (requestError) {
      setAgentError(requestError.message || 'Unable to reach the agent.')
      setAgentThinking(false)
    }
  }

  const handleDictation = (field) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError('Voice transcription is not supported in this browser.')
      return
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
      setListeningField(null)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.onstart = () => setListeningField(field)
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0].transcript).join(' ')
      if (field === 'title') {
        setTitle((current) => `${current}${current ? ' ' : ''}${transcript}`)
      } else {
        setContent((current) => `${current}${current ? ' ' : ''}${transcript}`)
      }
    }
    recognition.onerror = () => {
      setError('Voice transcription could not start. Check your microphone permission.')
      recognitionRef.current = null
      setListeningField(null)
    }
    recognition.onend = () => {
      recognitionRef.current = null
      setListeningField(null)
    }
    recognitionRef.current = recognition
    recognition.start()
  }

  const handleAttachments = (event) => {
    const selectedFiles = Array.from(event.target.files || [])
    setAttachments((current) => [
      ...current,
      ...selectedFiles.map((file) => ({ name: file.name, type: file.type })),
    ])
    event.target.value = ''
  }

  const handleLink = () => {
    const url = window.prompt('Paste a link to include with this document')
    if (url) setAttachments((current) => [...current, { name: url, type: 'link' }])
  }

  const handleCreate = async (event) => {
    event.preventDefault()

    if (!userId) return

    setLoading(true)
    setError('')

    const { data, error: createError } = await createDocument({
      title,
      content,
      user_id: userId,
      metadata: { attachments },
    })

    if (createError) {
      setError(createError.message)
      setLoading(false)
      return
    }

    setDocuments((current) => [data, ...current])
    setTitle('')
    setContent('')
    setAttachments([])
    setDocumentComposerOpen(false)
    setLoading(false)
  }

  const handleDelete = async (documentId) => {
    if (!userId) return

    setLoading(true)
    setError('')

    const { error: deleteError } = await deleteDocument(
      documentId,
      userId
    )

    if (deleteError) {
      setError(deleteError.message)
      setLoading(false)
      return
    }

    setDocuments((current) =>
      current.filter((doc) => doc.id !== documentId)
    )

    setLoading(false)
  }

  const handleInboxDelete = async (messageId) => {
    if (!window.confirm('Delete this inbox message?')) return

    setDeletingInboxId(messageId)
    setInboxError('')
    const { error: deleteError } = await supabase
      .from('instagram_inbox')
      .delete()
      .eq('id', messageId)

    if (deleteError) {
      setInboxError(deleteError.message)
    } else {
      setInboxMessages((current) => current.filter((message) => message.id !== messageId))
    }
    setDeletingInboxId(null)
  }

  const sortedDocuments = useMemo(
    () =>
      [...documents].sort(
        (a, b) =>
          new Date(b.created_at) - new Date(a.created_at)
      ),
    [documents]
  )

  const filteredDocuments = useMemo(() => {
    const query = documentSearch.trim().toLowerCase()

    if (!query) return sortedDocuments

    return sortedDocuments.filter((doc) =>
      `${doc.title} ${doc.content}`.toLowerCase().includes(query)
    )
  }, [documentSearch, sortedDocuments])

  const visibleDocuments = useMemo(() => {
    const ordered = [...filteredDocuments].sort((a, b) => {
      const difference = new Date(a.created_at) - new Date(b.created_at)
      return documentSort === 'oldest' ? difference : -difference
    })

    return documentLimit === 'all'
      ? ordered
      : ordered.slice(0, Number(documentLimit))
  }, [documentLimit, documentSort, filteredDocuments])

  const userName =
    session?.user?.email?.split('@')[0] || 'there'

  const visibleInboxMessages = useMemo(() => {
    const query = inboxSearch.trim().toLowerCase()
    const matching = query
      ? inboxMessages.filter((message) => `${message.username} ${message.text || ''}`.toLowerCase().includes(query))
      : inboxMessages

    return [...matching].sort((a, b) => {
      const difference = new Date(a.created_at) - new Date(b.created_at)
      return inboxFilter === 'oldest' ? difference : -difference
    })
  }, [inboxFilter, inboxMessages, inboxSearch])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex w-fit rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        <button type="button" onClick={() => setActiveTab('workspace')} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${activeTab === 'workspace' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>Workspace</button>
        <button type="button" onClick={() => setActiveTab('agent')} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${activeTab === 'agent' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}><SparklesIcon />Test Agent</button>
        <button type="button" onClick={() => setInboxOpen(true)} className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"><InboxIcon />Inbox</button>
      </div>

      {activeTab === 'workspace' ? <>

      {/* ================= WELCOME ================= */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="mb-2 text-sm font-medium text-violet-600">
              Your workspace
            </p>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {userName} 👋
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Manage your brand knowledge and keep all your important
              documents in one place.
            </p>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
            <FileIcon />
          </div>
        </div>
      </section>

      <DailyIntelligenceCard />

      <TrendingInstagramPosts
        topics={userPreferences.topics}
        area={userPreferences.area}
        userId={userId}
      />

      {/* ================= RAG ANALYTICS ================= */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">Customer answer quality</p>
            <h3 className="mt-1 font-semibold text-slate-900">How well your assistant is helping customers</h3>
            <p className="mt-1 text-sm text-slate-500">A simple view of how often customers receive useful, accurate answers from your brand information.</p>
          </div>
          <span className="flex items-center gap-2 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" />Healthy</span>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-violet-50 p-3"><dt className="text-xs text-violet-600">Customer questions answered</dt><dd className="mt-2 text-xl font-bold text-slate-900">1,284</dd><p className="mt-1 text-[11px] text-slate-500">This month</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Answers using the right information</dt><dd className="mt-2 text-xl font-bold text-slate-900">94.2%</dd><p className="mt-1 text-[11px] text-emerald-600">+3.8% vs. last month</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Answers backed by your content</dt><dd className="mt-2 text-xl font-bold text-slate-900">91.7%</dd><p className="mt-1 text-[11px] text-emerald-600">Strong coverage</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Answer quality score</dt><dd className="mt-2 text-xl font-bold text-slate-900">0.87</dd><p className="mt-1 text-[11px] text-slate-500">Higher is better</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Brand details used per answer</dt><dd className="mt-2 text-xl font-bold text-slate-900">5.4</dd><p className="mt-1 text-[11px] text-slate-500">On average</p></div>
          <div className="rounded-xl bg-amber-50 p-3"><dt className="text-xs text-amber-700">Answers to improve</dt><dd className="mt-2 text-xl font-bold text-slate-900">6.1%</dd><p className="mt-1 text-[11px] text-amber-700">May need more brand details</p></div>
        </dl>
      </section>

      {/* ================= CREATE DOCUMENT ================= */}
      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="px-6 py-4 sm:px-7">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <PlusIcon />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Create Document
              </h3>

              <p className="text-sm text-slate-500">
                Add knowledge or content to your workspace.
              </p>
            </div>
            </div>
            <button type="button" onClick={() => setDocumentComposerOpen((current) => !current)} className="shrink-0 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700">
              {documentComposerOpen ? 'Close' : 'New document'}
            </button>
          </div>
        </div>

        {documentComposerOpen && (
        <form
          onSubmit={handleCreate}
          className="space-y-5 border-t border-slate-100 p-6 sm:p-7"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Document title
            </label>

            <div className="relative">
              <input
                type="text"
                placeholder="e.g. Brand Guidelines"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
              <button type="button" onClick={() => handleDictation('title')} className={`absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg transition ${listeningField === 'title' ? 'bg-red-100 text-red-600' : 'text-slate-400 hover:bg-violet-50 hover:text-violet-600'}`} aria-label="Dictate document title" title="Dictate document title">
                <MicIcon />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Content
            </label>

            <div className="relative">
              <textarea
                placeholder="Write your document content here..."
                rows={5}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
              <button type="button" onClick={() => handleDictation('content')} className={`absolute right-2 top-3 flex h-8 w-8 items-center justify-center rounded-lg transition ${listeningField === 'content' ? 'bg-red-100 text-red-600' : 'text-slate-400 hover:bg-violet-50 hover:text-violet-600'}`} aria-label="Dictate document content" title="Dictate document content">
                <MicIcon />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <span className="mr-1 text-xs font-medium text-slate-500">Add to document</span>
            <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600" title="Add images">
              <ImageIcon /><span>Images</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleAttachments} />
            </label>
            <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600" title="Add documents">
              <FileIcon /><span>Documents</span>
              <input type="file" accept=".pdf,.doc,.docx,.txt,.md" multiple className="hidden" onChange={handleAttachments} />
            </label>
            <button type="button" onClick={handleLink} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600" title="Add a link">
              <LinkIcon /><span>Link</span>
            </button>
            <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600" title="Attach a file">
              <PaperclipIcon /><span>Other</span>
              <input type="file" multiple className="hidden" onChange={handleAttachments} />
            </label>
          </div>

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attachments.map((attachment, index) => (
                <span key={`${attachment.name}-${index}`} className="max-w-full truncate rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
                  {attachment.name}
                </span>
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !title || !content}
              className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Document'}
            </button>
          </div>
        </form>
        )}
      </section>

      {/* ================= DOCUMENTS ================= */}
      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="space-y-4 border-b border-slate-100 px-6 py-5 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-slate-900">
                Your Documents
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {documents.length === 0
                  ? 'No documents created yet.'
                  : `${documents.length} document${
                      documents.length === 1 ? '' : 's'
                    } in your workspace`}
              </p>
            </div>

            <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-violet-50 px-2 text-xs font-bold text-violet-700">
              {visibleDocuments.length}
            </div>
          </div>

          <label className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500 transition focus-within:border-violet-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100">
            <SearchIcon />
            <span className="sr-only">Search documents</span>
            <input
              type="search"
              value={documentSearch}
              onChange={(event) => setDocumentSearch(event.target.value)}
              placeholder="Search by title or content..."
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              Created
              <select value={documentSort} onChange={(event) => setDocumentSort(event.target.value)} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-violet-400">
                <option value="newest">Descending</option>
                <option value="oldest">Ascending</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              Retrieval amount
              <select value={documentLimit} onChange={(event) => setDocumentLimit(event.target.value)} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-violet-400">
                <option value="all">All results</option>
                <option value="5">5 results</option>
                <option value="10">10 results</option>
                <option value="20">20 results</option>
              </select>
            </label>
          </div>
        </div>

        <div className="p-6 sm:p-7">

          {loading && documents.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <span className="loading loading-spinner loading-md text-violet-600" />
            </div>
          )}

          {!loading && visibleDocuments.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
                <FileIcon />
              </div>

              <h4 className="font-semibold text-slate-800">
                {documentSearch ? 'No matching documents' : 'No documents yet'}
              </h4>

              <p className="mt-1 text-sm text-slate-500">
                {documentSearch
                  ? 'Try a different title or content search.'
                  : 'Create your first document using the form above.'}
              </p>
            </div>
          )}

          <div className="space-y-3">
            {visibleDocuments.map((doc) => (
              <div
                key={doc.id}
                className="group rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-violet-200 hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">

                  <div className="flex min-w-0 gap-4">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                      <FileIcon />
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate font-semibold text-slate-900">
                        {doc.title}
                      </h4>

                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(doc.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(doc.id)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                    aria-label={`Delete ${doc.title}`}
                  >
                    <TrashIcon />
                  </button>
                </div>

                <div className="mt-4 border-t border-slate-200/70 pt-4">
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                    {doc.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div
        className={`fixed inset-0 z-60 transition-opacity duration-300 ${inboxOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
        aria-hidden={!inboxOpen}
      >
        <button type="button" aria-label="Close inbox" onClick={() => setInboxOpen(false)} className="absolute inset-0 h-full w-full cursor-default bg-slate-950/30" />
        <aside
          aria-label="Inbox"
          className={`absolute right-0 top-0 flex h-full w-full max-w-[50vw] min-w-90 flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-out max-sm:min-w-0 max-sm:max-w-full ${inboxOpen ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">Customer inbox</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">People and queries</h2>
              <p className="mt-1 text-sm text-slate-500">See what customers are asking about your brand.</p>
            </div>
            <button type="button" onClick={() => setInboxOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Close inbox">
              <CloseIcon />
            </button>
          </div>

          <div className="border-b border-slate-100 px-6 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex min-h-10 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 transition focus-within:border-violet-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100 sm:max-w-sm">
                <span className="text-slate-400"><SearchIcon /></span>
                <span className="sr-only">Search inbox</span>
                <input value={inboxSearch} onChange={(event) => setInboxSearch(event.target.value)} placeholder="Search people or messages" className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
              </label>
              <select value={inboxFilter} onChange={(event) => setInboxFilter(event.target.value)} aria-label="Filter inbox" className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm outline-none transition hover:border-violet-300 focus:border-violet-400 focus:ring-4 focus:ring-violet-100">
                <option value="latest">Latest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-600">From
                <input type="date" value={inboxStartDate} max={inboxEndDate || undefined} onChange={(event) => setInboxStartDate(event.target.value)} className="mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100" />
              </label>
              <label className="text-xs font-semibold text-slate-600">To
                <input type="date" value={inboxEndDate} min={inboxStartDate || undefined} onChange={(event) => setInboxEndDate(event.target.value)} className="mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100" />
              </label>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-6">
            {inboxLoading ? (
              <div className="flex justify-center py-12"><span className="loading loading-spinner loading-md text-violet-600" /></div>
            ) : inboxError ? (
              <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{inboxError}</div>
            ) : visibleInboxMessages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No inbox messages match these filters.</div>
            ) : visibleInboxMessages.map((message) => {
              const initials = message.username.slice(0, 2).toUpperCase()
              return (
                <article key={message.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-violet-200">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">{initials}</div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900">{message.username}</h3>
                        <p className="mt-1 text-xs text-slate-400">{new Date(message.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => handleInboxDelete(message.id)} disabled={deletingInboxId === message.id} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50" aria-label={`Delete message from ${message.username}`} title="Delete message">
                      <TrashIcon />
                    </button>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap border-t border-slate-100 pt-4 text-sm leading-6 text-slate-700">{message.text || 'No message text provided.'}</p>
                </article>
              )
            })}
          </div>
        </aside>
      </div>
      </> : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5 sm:px-7">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><SparklesIcon /></div>
              <div>
                <h2 className="font-semibold text-slate-900">Test Agent</h2>
                <p className="mt-1 text-sm text-slate-500">Ask the agent a one-off question using your connected Instagram business context.</p>
              </div>
            </div>
            <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">Test chats are not stored. Each message is sent independently, so the agent does not receive earlier chat messages.</p>
          </div>

          <div ref={agentChatRef} className="h-[28rem] space-y-4 overflow-y-auto bg-slate-50 p-5 sm:p-7">
            {agentMessages.length === 0 && !agentThinking && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600"><SparklesIcon /></div>
                <p className="font-semibold text-slate-800">Start a test conversation</p>
                <p className="mt-1 max-w-sm text-sm text-slate-500">Responses will appear here, with a simulated streaming effect.</p>
              </div>
            )}
            {agentMessages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${message.role === 'user' ? 'rounded-br-md bg-violet-600 text-white' : 'rounded-bl-md border border-slate-200 bg-white text-slate-700'}`}>
                  {message.content || <span className="inline-flex gap-1 px-1"><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" /></span>}
                </div>
              </div>
            ))}
            {agentThinking && <div className="flex items-center gap-2 text-sm font-medium text-violet-700"><span className="h-2 w-2 animate-pulse rounded-full bg-violet-500" />Thinking…</div>}
          </div>

          <form onSubmit={handleAgentSubmit} className="space-y-3 border-t border-slate-100 p-5 sm:p-7">
            <label className="block text-xs font-semibold text-slate-600">Instagram business ID<input value={instagramBusinessId} onChange={(event) => setInstagramBusinessId(event.target.value)} placeholder="Required by the agent endpoint" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100" /></label>
            {agentError && <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-600">{agentError}</p>}
            <div className="flex gap-3">
              <textarea value={agentPrompt} onChange={(event) => setAgentPrompt(event.target.value)} rows={2} placeholder="Ask the agent anything…" className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100" />
              <button type="submit" disabled={!agentPrompt.trim() || agentThinking} className="self-end rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50">{agentThinking ? 'Thinking…' : 'Send'}</button>
            </div>
          </form>
        </section>
      )}
    </div>
  )
}

function InboxIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v13a2.5 2.5 0 01-2.5 2.5h-11A2.5 2.5 0 014 18.5v-13z" />
      <path d="M4 14h4l1.5 2h5L16 14h4M8 8h8M8 11h5" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}
