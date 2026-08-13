import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  createCommentModerationRule,
  deleteAllCommentModerationRules,
  deleteCommentModerationRule,
  getCommentModerationRules,
  updateCommentModerationRule,
} from '../services/commentModerationService'

export default function CommentModerationPage() {
  const { session } = useAuth()
  const userId = session?.user?.id
  const [rules, setRules] = useState([])
  const [forbiddenComment, setForbiddenComment] = useState('')
  const [similarityThreshold, setSimilarityThreshold] = useState(0.8)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savingRuleIds, setSavingRuleIds] = useState({})

  const loadRules = async () => {
    if (!userId) return
    setLoading(true)
    setError('')
    const { data, error: fetchError } = await getCommentModerationRules(userId)
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setRules(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadRules()
  }, [userId])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!userId || !forbiddenComment.trim()) return

    setLoading(true)
    setError('')

    const { data, error: createError } = await createCommentModerationRule({
      user_id: userId,
      forbidden_comment: forbiddenComment,
      similarity_threshold: Number(similarityThreshold),
    })

    if (createError) {
      setError(createError.message)
      setLoading(false)
      return
    }

    setRules((current) => [data, ...current])
    setForbiddenComment('')
    setSimilarityThreshold(0.8)
    setLoading(false)
  }

  const handleDelete = async (ruleId) => {
    if (!userId) return
    setLoading(true)
    setError('')

    const { error: deleteError } = await deleteCommentModerationRule(ruleId, userId)
    if (deleteError) {
      setError(deleteError.message)
      setLoading(false)
      return
    }

    setRules((current) => current.filter((rule) => rule.id !== ruleId))
    setLoading(false)
  }

  const handleDeleteAll = async () => {
    if (!userId) return
    setLoading(true)
    setError('')

    const { error: deleteError } = await deleteAllCommentModerationRules(userId)
    if (deleteError) {
      setError(deleteError.message)
      setLoading(false)
      return
    }

    setRules([])
    setLoading(false)
  }

  const handleThresholdLocalChange = (ruleId, value) => {
    setRules((current) => current.map((r) => (r.id === ruleId ? { ...r, similarity_threshold: value } : r)))
  }

  const saveThreshold = async (ruleId, value) => {
    if (!userId) return
    setSavingRuleIds((s) => ({ ...s, [ruleId]: true }))
    setError('')
    const { data, error: updateError } = await updateCommentModerationRule(ruleId, userId, Number(value))
    if (updateError) {
      setError(updateError.message)
      setSavingRuleIds((s) => {
        const copy = { ...s }
        delete copy[ruleId]
        return copy
      })
      return
    }

    setRules((current) => current.map((r) => (r.id === ruleId ? data : r)))
    setSavingRuleIds((s) => {
      const copy = { ...s }
      delete copy[ruleId]
      return copy
    })
  }

  const sortedRules = useMemo(
    () => [...rules].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [rules]
  )

  return (
    <div className="space-y-4">
      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title">Comment Moderation</h2>
          <p>Manage your forbidden comment rules, including embeddings-backed similarity thresholds.</p>
        </div>
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h3 className="card-title">Create Moderation Rule</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              className="textarea textarea-bordered w-full"
              placeholder="Forbidden comment text"
              rows={4}
              value={forbiddenComment}
              onChange={(event) => setForbiddenComment(event.target.value)}
            />
            <label className="flex items-center gap-3">
              <span className="font-medium">Similarity threshold</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={similarityThreshold}
                onChange={(event) => setSimilarityThreshold(event.target.value)}
                className="range range-primary flex-1"
              />
              <span className="w-16 text-right">{similarityThreshold}</span>
            </label>
            <button type="submit" className="btn btn-primary" disabled={loading || !forbiddenComment.trim()}>
              {loading ? 'Saving...' : 'Add Rule'}
            </button>
          </form>
          {error && <p className="text-error mt-2">{error}</p>}
        </div>
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="card-title">Your Moderation Rules</h3>
              <p className="text-sm opacity-70">Rules are loaded from your Supabase backend.</p>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleDeleteAll} disabled={loading || rules.length === 0}>
              Delete All
            </button>
          </div>

          {loading && <p>Loading...</p>}
          {!loading && sortedRules.length === 0 && <p>No moderation rules yet.</p>}

          <div className="space-y-3 mt-4">
            {sortedRules.map((rule) => (
              <div key={rule.id} className="border rounded-lg p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                  <div>
                    <p className="font-semibold">{rule.forbidden_comment}</p>
                    <label className="flex items-center gap-3">
                      <span className="font-medium">Threshold</span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={rule.similarity_threshold}
                        onChange={(e) => handleThresholdLocalChange(rule.id, Number(e.target.value))}
                        onMouseUp={(e) => saveThreshold(rule.id, Number(e.target.value))}
                        onTouchEnd={(e) => saveThreshold(rule.id, Number(e.target.value))}
                        onBlur={(e) => saveThreshold(rule.id, Number(e.target.value))}
                        className="range range-primary flex-1"
                      />
                      <span className="w-16 text-right">{rule.similarity_threshold}</span>
                    </label>
                    <p className="text-xs opacity-60">Created at: {new Date(rule.created_at).toLocaleString()}</p>
                  </div>
                  <button type="button" className="btn btn-sm btn-error self-start" onClick={() => handleDelete(rule.id)}>
                    Delete
                  </button>
                  {savingRuleIds[rule.id] && <div className="text-sm opacity-70">Saving...</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
