import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getUserPrompts, upsertUserPrompts } from '../lib/prompts'

const SYSTEM_MAX_LENGTH = 500
const NOTIFY_MAX_LENGTH = 250
const ABOUT_MAX_LENGTH = 500

function SettingsIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z" />
      <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5v.1h-2.5v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H6.5v-2.5h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 001.9.3 1.7 1.7 0 001-1.5V4h2.5v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 00-.3 1.9 1.7 1.7 0 001.5 1h.1v2.5h-.1a1.7 1.7 0 00-1.5 1z" />
    </svg>
  )
}

function SparklesIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z" />
      <path d="M19 16l.6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6L19 16z" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M5 12l4 4L19 6" />
    </svg>
  )
}

export default function SettingsPage() {
  const { session } = useAuth()
  const userId = session?.user?.id

  const [systemPrompt, setSystemPrompt] = useState('')
  const [notifyPrompt, setNotifyPrompt] = useState('')
  const [aboutMe, setAboutMe] = useState('')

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

      const { data, error: loadError } =
        await getUserPrompts(userId)

      if (!isMounted) return

      if (loadError) {
        setError(loadError.message)
      } else {
        setSystemPrompt(data?.system_prompt ?? '')
        setNotifyPrompt(data?.notify_prompt ?? '')
        setAboutMe(data?.about_me ?? '')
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
      setError(
        'Please sign in before saving prompt settings.'
      )
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const { error: saveError } =
      await upsertUserPrompts(userId, {
        system_prompt: systemPrompt.trim(),
        notify_prompt: notifyPrompt.trim(),
        about_me: aboutMe.trim(),
      })

    if (saveError) {
      setError(saveError.message)
    } else {
      setSuccess('Prompt settings saved successfully.')

      setTimeout(() => {
        setSuccess('')
      }, 3000)
    }

    setSaving(false)
  }

  return (
    <div className="page-settings mx-auto max-w-7xl space-y-6 pb-12">

      {/* ================= PAGE HEADER ================= */}
      <header className="hero-glass px-6 py-6 sm:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-violet)]">
          Workspace preferences
        </p>

        <h1 className="mt-1.5 text-[24px] font-bold leading-tight tracking-[-0.03em] text-slate-900 sm:text-[28px]">
          Settings
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Customize how your AI assistant behaves and how
          notifications are written for your brand.
        </p>
      </header>

      {/* ================= STATUS ================= */}
      {success && (
        <div className="glass-panel rounded-2xl !border-emerald-200/60 px-4 py-3 text-sm font-medium text-emerald-700">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/60 backdrop-blur-md">
            <CheckIcon />
          </span>

          {success}
        </div>
      )}

      {error && (
        <div className="glass-panel rounded-2xl !border-red-200/50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* ================= ACCOUNT STATUS ================= */}
      <div className="glass-surface-1 border-glass rounded-2xl p-5 sm:p-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-4">

            <div className="icon-chip !h-12 !w-12">
              <SettingsIcon />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900">
                AI Preferences
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your assistant's communication style.
              </p>
            </div>

          </div>

          <div
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
              userId
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-amber-50 text-amber-600'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                userId
                  ? 'bg-emerald-500'
                  : 'bg-amber-500'
              }`}
            />

            {userId
              ? 'Profile connected'
              : 'Sign in required'}
          </div>

        </div>
      </div>

      {/* ================= PLAN USAGE ================= */}
      <section className="grid gap-6 lg:grid-cols-[1fr_1.35fr]">
        <div className="stat-tile p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">Account usage</p>
              <h2 className="mt-1 text-base font-bold text-slate-900">Credits used</h2>
            </div>
            <span className="rounded-lg border border-amber-200/50 bg-amber-50/50 px-2.5 py-1 text-xs font-bold text-amber-700 backdrop-blur-md">Mock data</span>
          </div>

          <div className="mt-6 flex items-end justify-between">
            <p className="text-4xl font-bold tracking-[-0.03em] text-slate-900">68<span className="text-2xl text-slate-400">%</span></p>
            <p className="text-sm text-slate-500">6,800 / 10,000 credits</p>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/55 backdrop-blur-md">
            <div className="h-full w-[68%] rounded-full bg-violet-600" />
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Current billing cycle</span>
            <span>12 days remaining</span>
          </div>
        </div>

        <div className="hero-glass p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="pill-glass !text-violet-700 font-bold">CURRENT PLAN · STARTER</span>
              <h2 className="mt-3 text-xl font-bold tracking-[-0.02em] text-slate-900">Make more room for your brand.</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Upgrade for more AI credits, larger knowledge collections, and faster retrieval across your workspace.</p>
            </div>
            <button type="button" className="btn-glass-primary shrink-0">
              Upgrade membership
            </button>
          </div>
          <div className="mt-5 grid gap-2 border-t border-white/55 pt-4 text-sm text-slate-700 sm:grid-cols-3">
            <span className="flex items-center gap-2"><CheckIcon /> 25,000 credits</span>
            <span className="flex items-center gap-2"><CheckIcon /> Unlimited documents</span>
            <span className="flex items-center gap-2"><CheckIcon /> Priority assistance</span>
          </div>
        </div>
      </section>

      {/* ================= PROMPT FORM ================= */}
      <form
        onSubmit={handleSave}
        className="glass-panel rounded-[24px]"
      >

        {/* Form Header */}
        <div className="border-b border-white/50 px-5 py-5 sm:px-6">

          <div className="flex items-start gap-3">

            <div className="icon-chip shrink-0">
              <SparklesIcon />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900">
                Assistant Prompts
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Define the behavior and notification style
                used by your AI features.
              </p>
            </div>

          </div>

        </div>

        <div className="space-y-6 p-5 sm:p-6">

          <div className="glass-surface-1 border-glass rounded-2xl p-4 sm:p-5">

            <div className="mb-3 flex items-start justify-between gap-4">

              <div>
                <label className="text-sm font-bold text-slate-800">
                  About Me
                </label>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Share the business context your AI assistant should know.
                </p>
              </div>

              <span
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  aboutMe.length >= ABOUT_MAX_LENGTH
                    ? 'bg-red-50/70 text-red-600 backdrop-blur-md'
                    : 'bg-white/55 text-slate-500 backdrop-blur-md'
                }`}
              >
                {aboutMe.length}/{ABOUT_MAX_LENGTH}
              </span>

            </div>

            <textarea
              value={aboutMe}
              onChange={(event) =>
                setAboutMe(
                  event.target.value.slice(0, ABOUT_MAX_LENGTH)
                )
              }
              disabled={loading}
              rows={5}
              placeholder="what is the business about?"
              className="textarea-glass disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div className="mt-3 flex items-center justify-between">

              <span className="text-xs text-slate-400">
                Give your assistant useful business context.
              </span>

              <span className="text-xs font-medium text-slate-400">
                Maximum {ABOUT_MAX_LENGTH} characters
              </span>

            </div>

          </div>

          {/* ================= SYSTEM PROMPT ================= */}
          <div className="glass-surface-1 border-glass rounded-2xl p-4 sm:p-5">

            <div className="mb-3 flex items-start justify-between gap-4">

              <div>
                <label className="text-sm font-bold text-slate-800">
                  System Prompt
                </label>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Defines how your AI assistant should behave,
                  respond, and represent your brand.
                </p>
              </div>

              <span
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  systemPrompt.length >=
                  SYSTEM_MAX_LENGTH
                    ? 'bg-red-50/70 text-red-600 backdrop-blur-md'
                    : 'bg-white/55 text-slate-500 backdrop-blur-md'
                }`}
              >
                {systemPrompt.length}/
                {SYSTEM_MAX_LENGTH}
              </span>

            </div>

            <textarea
              value={systemPrompt}
              onChange={(event) =>
                setSystemPrompt(
                  event.target.value.slice(
                    0,
                    SYSTEM_MAX_LENGTH
                  )
                )
              }
              disabled={loading}
              rows={7}
              placeholder="Example: You are a helpful brand assistant. Always respond professionally, clearly, and in a friendly tone..."
              className="textarea-glass disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div className="mt-3 flex items-center justify-between">

              <span className="text-xs text-slate-400">
                Keep it clear and specific.
              </span>

              <span className="text-xs font-medium text-slate-400">
                Maximum {SYSTEM_MAX_LENGTH} characters
              </span>

            </div>

          </div>

          {/* ================= NOTIFICATION PROMPT ================= */}
          <div className="glass-panel-subtle rounded-2xl p-4 sm:p-5">

            <div className="mb-3 flex items-start justify-between gap-4">

              <div className="flex gap-3">

                <div className="icon-chip !h-9 !w-9 !rounded-xl !text-blue-600 shrink-0">
                  <BellIcon />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-800">
                    Notification Prompt
                  </label>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Controls the tone and style of automated
                    notifications.
                  </p>
                </div>

              </div>

              <span
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  notifyPrompt.length >=
                  NOTIFY_MAX_LENGTH
                    ? 'bg-red-50/70 text-red-600 backdrop-blur-md'
                    : 'bg-white/55 text-slate-500 backdrop-blur-md'
                }`}
              >
                {notifyPrompt.length}/
                {NOTIFY_MAX_LENGTH}
              </span>

            </div>

            <textarea
              value={notifyPrompt}
              onChange={(event) =>
                setNotifyPrompt(
                  event.target.value.slice(
                    0,
                    NOTIFY_MAX_LENGTH
                  )
                )
              }
              disabled={loading}
              rows={5}
              placeholder="Example: Keep notifications short, friendly, and action-oriented..."
              className="textarea-glass disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div className="mt-3 flex items-center justify-between">

              <span className="text-xs text-slate-400">
                Short and direct works best.
              </span>

              <span className="text-xs font-medium text-slate-400">
                Maximum {NOTIFY_MAX_LENGTH} characters
              </span>

            </div>

          </div>

          {/* ================= SAVE ================= */}
          <div className="flex flex-col gap-4 border-t border-white/50 pt-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="text-sm text-slate-500">
              {loading
                ? 'Loading your saved preferences...'
                : 'Your changes are saved to your account.'}
            </div>

            <button
              type="submit"
              disabled={
                saving ||
                loading ||
                !userId
              }
              className="btn-glass-primary px-6 py-3 text-sm disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckIcon />
                  Save Changes
                </>
              )}
            </button>

          </div>

        </div>
      </form>

    </div>
  )
}