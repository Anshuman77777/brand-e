import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getUserPrompts, upsertUserPrompts } from '../lib/prompts'

const SYSTEM_MAX_LENGTH = 500
const NOTIFY_MAX_LENGTH = 250

export default function SettingsPage() {
  const { session } = useAuth()
  const userId = session?.user?.id

  const [systemPrompt, setSystemPrompt] = useState('')
  const [notifyPrompt, setNotifyPrompt] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadPrompts() {
      if (!userId) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const { data, error: loadError } = await getUserPrompts(userId)

      if (!isMounted) return

      if (loadError) {
        setError(loadError.message)
      } else {
        setSystemPrompt(data?.system_prompt ?? '')
        setNotifyPrompt(data?.notify_prompt ?? '')
      }

      setLoading(false)
    }

    loadPrompts()

    return () => {
      isMounted = false
    }
  }, [userId])

  const handleSave = async (event) => {
    event.preventDefault()

    if (!userId) {
      setError('Please sign in before saving prompt settings.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const { error: saveError } = await upsertUserPrompts(userId, {
      system_prompt: systemPrompt.trim(),
      notify_prompt: notifyPrompt.trim(),
    })

    if (saveError) {
      setError(saveError.message)
    } else {
      setSuccess('Prompts updated successfully.')
    }

    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <div className="card border border-base-300 bg-gradient-to-br from-base-100 to-base-200 shadow-xl">
        <div className="card-body">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="badge badge-primary badge-outline mb-3">Prompt studio</div>
              <h2 className="card-title text-2xl">Shape your assistant messaging</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-base-content/70">
                Fine-tune the system behavior and notification tone with polished prompts that are saved directly to Supabase.
              </p>
            </div>
            <div className="rounded-full border border-base-300 bg-base-100/80 px-3 py-2 text-sm font-medium text-base-content/80">
              {userId ? 'Connected to your profile' : 'Sign in to save changes'}
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="card border border-base-300 bg-base-100 shadow-xl">
        <div className="card-body space-y-6">
          {error ? (
            <div className="alert alert-error shadow-sm">
              <span>{error}</span>
            </div>
          ) : null}

          {success ? (
            <div className="alert alert-success shadow-sm">
              <span>{success}</span>
            </div>
          ) : null}

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="form-control rounded-2xl border border-base-300 bg-base-200/50 p-4">
              <label className="label px-0 pt-0">
                <span className="label-text text-base font-semibold">System prompt</span>
                <span className={`label-text-alt ${systemPrompt.length > SYSTEM_MAX_LENGTH ? 'text-error' : 'text-base-content/70'}`}>
                  {systemPrompt.length}/{SYSTEM_MAX_LENGTH}
                </span>
              </label>
              <textarea
                className="textarea textarea-bordered min-h-40 w-full resize-y"
                value={systemPrompt}
                onChange={(event) => setSystemPrompt(event.target.value.slice(0, SYSTEM_MAX_LENGTH))}
                placeholder="Write a concise paragraph that defines the assistant's behavior..."
                disabled={loading}
              />
              <label className="label px-0 pb-0">
                <span className="label-text-alt">Best used as one short paragraph.</span>
              </label>
            </div>

            <div className="form-control rounded-2xl border border-base-300 bg-base-200/50 p-4">
              <label className="label px-0 pt-0">
                <span className="label-text text-base font-semibold">Notification prompt</span>
                <span className={`label-text-alt ${notifyPrompt.length > NOTIFY_MAX_LENGTH ? 'text-error' : 'text-base-content/70'}`}>
                  {notifyPrompt.length}/{NOTIFY_MAX_LENGTH}
                </span>
              </label>
              <textarea
                className="textarea textarea-bordered min-h-40 w-full resize-y"
                value={notifyPrompt}
                onChange={(event) => setNotifyPrompt(event.target.value.slice(0, NOTIFY_MAX_LENGTH))}
                placeholder="Keep this shorter and more action-oriented..."
                disabled={loading}
              />
              <label className="label px-0 pb-0">
                <span className="label-text-alt">Shorter and more direct than the system prompt.</span>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-base-300 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-base-content/70">
              {loading ? 'Loading your saved prompts…' : 'Changes are saved instantly when you press the button below.'}
            </div>
            <button className={`btn btn-primary ${saving ? 'loading' : ''}`} type="submit" disabled={saving || loading || !userId}>
              {saving ? 'Saving...' : 'Save prompts'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
