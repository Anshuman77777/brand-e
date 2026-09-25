import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  createCommentModerationRule,
  deleteAllCommentModerationRules,
  deleteCommentModerationRule,
  getCommentModerationRules,
  updateCommentModerationRule,
} from '../services/commentModerationService'

function ShieldIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3l7 3v5c0 4.8-3 8.5-7 10-4-1.5-7-5.2-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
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

function RefreshIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M20 11a8 8 0 00-14.9-3M4 5v4h4" />
      <path d="M4 13a8 8 0 0014.9 3M20 19v-4h-4" />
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

export default function CommentModerationPage() {
  const { session } = useAuth()
  const userId = session?.user?.id

  const [rules, setRules] = useState([])
  const [ruleThresholds, setRuleThresholds] = useState({})
  const [forbiddenComment, setForbiddenComment] = useState('')
  const [similarityThreshold, setSimilarityThreshold] = useState(0.8)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [ruleSearch, setRuleSearch] = useState('')

  const loadRules = async () => {
    if (!userId) return

    setLoading(true)
    setError('')

    const { data, error: fetchError } =
      await getCommentModerationRules(userId)

    if (fetchError) {
      setError(fetchError.message)
    } else {
      const nextRules = data || []
      setRules(nextRules)
      setRuleThresholds(
        Object.fromEntries(
          nextRules.map((rule) => [rule.id, Number(rule.similarity_threshold)])
        )
      )
    }

    setLoading(false)
  }

  useEffect(() => {
    loadRules()
  }, [userId])

  const showSuccess = (message) => {
    setSuccessMessage(message)

    setTimeout(() => {
      setSuccessMessage('')
    }, 3000)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!userId || !forbiddenComment.trim()) return

    setLoading(true)
    setError('')
    setSuccessMessage('')

    const { data, error: createError } =
      await createCommentModerationRule({
        user_id: userId,
        forbidden_comment: forbiddenComment.trim(),
        similarity_threshold: Number(similarityThreshold),
      })

    if (createError) {
      setError(createError.message)
      setLoading(false)
      return
    }

    setRules((current) => [data, ...current])
    setRuleThresholds((current) => ({
      ...current,
      [data.id]: Number(data.similarity_threshold),
    }))

    setForbiddenComment('')
    setSimilarityThreshold(0.8)

    showSuccess('Moderation rule added successfully.')
    setLoading(false)
  }

  const handleDelete = async (ruleId) => {
    if (!userId) return

    setLoading(true)
    setError('')
    setSuccessMessage('')

    const { error: deleteError } =
      await deleteCommentModerationRule(ruleId, userId)

    if (deleteError) {
      setError(deleteError.message)
      setLoading(false)
      return
    }

    setRules((current) =>
      current.filter((rule) => rule.id !== ruleId)
    )
    setRuleThresholds((current) => {
      const nextThresholds = { ...current }
      delete nextThresholds[ruleId]
      return nextThresholds
    })

    showSuccess('Moderation rule deleted.')
    setLoading(false)
  }

  const updateRuleThreshold = async (ruleId, nextThreshold) => {
    const numericValue = Number(nextThreshold)
    const currentRule = rules.find((rule) => rule.id === ruleId)
    const previousValue = currentRule
      ? Number(currentRule.similarity_threshold)
      : numericValue

    setRuleThresholds((current) => ({
      ...current,
      [ruleId]: numericValue,
    }))

    setRules((current) =>
      current.map((rule) =>
        rule.id === ruleId
          ? { ...rule, similarity_threshold: numericValue }
          : rule
      )
    )

    if (!userId) return

    setLoading(true)
    setError('')

    const { error: updateError } = await updateCommentModerationRule(
      ruleId,
      userId,
      numericValue
    )

    if (updateError) {
      setRuleThresholds((current) => ({
        ...current,
        [ruleId]: previousValue,
      }))

      setRules((current) =>
        current.map((rule) =>
          rule.id === ruleId
            ? { ...rule, similarity_threshold: previousValue }
            : rule
        )
      )

      setError(updateError.message)
    } else {
      showSuccess('Threshold updated successfully.')
    }

    setLoading(false)
  }

  const handleDeleteAll = async () => {
    if (!userId || rules.length === 0) return

    const confirmed = window.confirm(
      'Are you sure you want to delete all moderation rules?'
    )

    if (!confirmed) return

    setLoading(true)
    setError('')
    setSuccessMessage('')

    const { error: deleteError } =
      await deleteAllCommentModerationRules(userId)

    if (deleteError) {
      setError(deleteError.message)
      setLoading(false)
      return
    }

    setRules([])
    setRuleThresholds({})

    showSuccess('All moderation rules deleted.')
    setLoading(false)
  }

  const sortedRules = useMemo(
    () =>
      [...rules].sort(
        (a, b) =>
          new Date(b.created_at) -
          new Date(a.created_at)
      ),
    [rules]
  )

  const filteredRules = useMemo(() => {
    const query = ruleSearch.trim().toLowerCase()

    if (!query) return sortedRules

    return sortedRules.filter((rule) =>
      rule.forbidden_comment.toLowerCase().includes(query)
    )
  }, [ruleSearch, sortedRules])

  return (
    <div className="page-moderation mx-auto max-w-7xl space-y-6 pb-12">

      {/* ================= SUCCESS TOAST ================= */}
      {successMessage && (
        <div className="fixed right-5 top-5 z-[100]">
          <div className="toast-glass flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              ✓
            </span>

            <span>{successMessage}</span>
          </div>
        </div>
      )}

      {/* ================= PAGE HEADER ================= */}
      <header className="hero-glass px-6 py-6 sm:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-violet)]">
          Safety & automation
        </p>

        <h1 className="mt-1.5 text-[24px] font-bold leading-tight tracking-[-0.03em] text-slate-900 sm:text-[28px]">
          Comment Moderation
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Automatically identify and manage comments that match
          your moderation rules.
        </p>
      </header>

      {/* ================= OVERVIEW CARDS ================= */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="stat-tile p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Active Rules
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                {rules.length}
              </p>
            </div>

            <div className="icon-chip !h-11 !w-11">
              <ShieldIcon />
            </div>
          </div>
        </div>

        <div className="stat-tile p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Default Threshold
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                80%
              </p>
            </div>

            <div className="icon-chip !h-11 !w-11 !text-blue-600">
              %
            </div>
          </div>
        </div>

        <div className="stat-tile p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Moderation Status
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />

                <span className="text-sm font-semibold text-emerald-600">
                  Active
                </span>
              </div>
            </div>

            <div className="icon-chip !h-11 !w-11 !text-emerald-600">
              ✓
            </div>
          </div>
        </div>

      </div>

      {/* ================= CREATE RULE ================= */}
      <div className="glass-panel rounded-[24px]">

        <div className="border-b border-white/50 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">

            <div className="icon-chip shrink-0">
              <PlusIcon />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900">
                Create Moderation Rule
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Add a comment or phrase that should be flagged
                by your moderation system.
              </p>
            </div>

          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-5 sm:p-6"
        >

          {/* Comment */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Forbidden Comment
            </label>

            <textarea
              rows={4}
              placeholder="Enter the comment or phrase you want to moderate..."
              value={forbiddenComment}
              onChange={(event) =>
                setForbiddenComment(event.target.value)
              }
              className="textarea-glass"
            />

            <p className="mt-2 text-xs text-slate-400">
              Similar comments can also be detected using the
              similarity threshold.
            </p>
          </div>

          {/* Threshold */}
          <div className="glass-panel-subtle rounded-xl p-4">

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Similarity Threshold
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Higher values require a closer match.
                </p>
              </div>

              <span className="rounded-lg bg-violet-100 px-3 py-1.5 text-sm font-bold text-violet-700">
                {Math.round(
                  Number(similarityThreshold) * 100
                )}
                %
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={similarityThreshold}
              onChange={(event) =>
                setSimilarityThreshold(event.target.value)
              }
              className="mt-4 w-full accent-violet-600"
            />

            <div className="mt-1 flex justify-between text-[11px] text-slate-400">
              <span>More matches</span>
              <span>More precise</span>
            </div>

          </div>

          {/* Error */}
          {error && (
            <div className="glass-panel rounded-xl !border-red-200/50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                loading ||
                !forbiddenComment.trim()
              }
              className="btn-glass-primary disabled:opacity-50"
            >
              <PlusIcon />

              {loading
                ? 'Saving...'
                : 'Add Moderation Rule'}
            </button>
          </div>

        </form>
      </div>

      {/* ================= RULES ================= */}
      <div className="glass-panel rounded-[24px]">

        {/* Rules Header */}
        <div className="flex flex-col gap-4 border-b border-white/50 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">

          <div>
            <h2 className="text-base font-bold text-slate-900">
              Your Moderation Rules
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredRules.length === 0
                ? ruleSearch
                  ? 'No matching rules.'
                  : 'No rules have been created yet.'
                : `${filteredRules.length} active ${
                    filteredRules.length === 1
                      ? 'rule'
                      : 'rules'
                  }`}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">

            <label className="flex w-full items-center gap-2 glass-panel-subtle rounded-xl px-3 py-2.5 text-sm text-slate-500 transition focus-within:border-violet-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100 sm:w-56">
              <SearchIcon />
              <span className="sr-only">Search moderation rules</span>
              <input
                type="search"
                value={ruleSearch}
                onChange={(event) => setRuleSearch(event.target.value)}
                placeholder="Search rules..."
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </label>

            <button
              type="button"
              onClick={loadRules}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl glass-panel px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-white/75 hover:bg-white/55 hover:text-violet-700 disabled:opacity-50"
            >
              <RefreshIcon />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleDeleteAll}
              disabled={
                loading || rules.length === 0
              }
              className="btn-glass-danger disabled:opacity-40"
            >
              <TrashIcon />
              Delete All
            </button>

          </div>
        </div>

        {/* Rules Content */}
        <div className="p-5 sm:p-6">

          {loading && rules.length === 0 && (
            <div className="py-12 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/60 border-t-violet-600" />

              <p className="mt-3 text-sm text-slate-500">
                Loading moderation rules...
              </p>
            </div>
          )}

          {!loading && filteredRules.length === 0 && (
            <div className="rounded-2xl border border-dashed border-glass/40 bg-white/25 px-6 py-12 text-center backdrop-blur-md">

              <div className="icon-chip !h-14 !w-14 !rounded-2xl text-[var(--text-muted)]">
                <ShieldIcon className="h-6 w-6" />
              </div>

              <h3 className="mt-4 text-base font-bold text-slate-900">
                {ruleSearch ? 'No matching moderation rules' : 'No moderation rules'}
              </h3>

              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                {ruleSearch
                  ? 'Try a different phrase search.'
                  : "Create your first moderation rule above to start protecting your brand's comments."}
              </p>

            </div>
          )}

          <div className="space-y-3">

            {filteredRules.map((rule) => (
              <div
                key={rule.id}
                className="group glass-panel rounded-[24px] p-4 transition hover:border-white/75 hover:shadow-md sm:p-5"
              >

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                  <div className="flex min-w-0 gap-3">

                    <div className="icon-chip shrink-0">
                      <ShieldIcon />
                    </div>

                    <div className="min-w-0">

                      <p className="break-words text-sm font-semibold leading-6 text-slate-800">
                        {rule.forbidden_comment}
                      </p>

                      <div className="mt-3 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                            Threshold{' '}
                            {Math.round(
                              Number(
                                ruleThresholds[rule.id] ?? rule.similarity_threshold
                              ) * 100
                            )}
                            %
                          </span>

                          <span className="text-xs text-slate-400">
                            Created{' '}
                            {new Date(
                              rule.created_at
                            ).toLocaleString()}
                          </span>
                        </div>

                        <div className="max-w-xs">
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={Number(
                              ruleThresholds[rule.id] ?? rule.similarity_threshold
                            )}
                            onChange={(event) =>
                              updateRuleThreshold(rule.id, event.target.value)
                            }
                            className="w-full accent-violet-600"
                          />
                        </div>
                      </div>

                    </div>

                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      handleDelete(rule.id)
                    }
                    className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200/50 bg-red-50/40 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50/80 disabled:opacity-50"
                  >
                    <TrashIcon />
                    Delete
                  </button>

                </div>

              </div>
            ))}

          </div>

        </div>
      </div>

    </div>
  )
}