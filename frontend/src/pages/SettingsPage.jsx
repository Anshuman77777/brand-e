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
    <div className="mx-auto max-w-7xl space-y-6 pb-12">

      {/* ================= PAGE HEADER ================= */}
      <div>
        <p className="text-sm font-medium text-violet-600">
          Workspace preferences
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Customize how your AI assistant behaves and how
          notifications are written for your brand.
        </p>
      </div>

      {/* ================= STATUS ================= */}
      {success && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white">
            <CheckIcon />
          </span>

          {success}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* ================= ACCOUNT STATUS ================= */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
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
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">Account usage</p>
              <h2 className="mt-1 text-base font-bold text-slate-900">Credits used</h2>
            </div>
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">Mock data</span>
          </div>

          <div className="mt-6 flex items-end justify-between">
            <p className="text-4xl font-bold tracking-tight text-slate-900">68<span className="text-2xl text-slate-400">%</span></p>
            <p className="text-sm text-slate-500">6,800 / 10,000 credits</p>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-[68%] rounded-full bg-violet-600" />
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Current billing cycle</span>
            <span>12 days remaining</span>
          </div>
        </div>

        <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-violet-700">CURRENT PLAN · STARTER</span>
              <h2 className="mt-3 text-xl font-bold text-slate-900">Make more room for your brand.</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Upgrade for more AI credits, larger knowledge collections, and faster retrieval across your workspace.</p>
            </div>
            <button type="button" className="shrink-0 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow-md">
              Upgrade membership
            </button>
          </div>
          <div className="mt-5 grid gap-2 border-t border-violet-200 pt-4 text-sm text-slate-700 sm:grid-cols-3">
            <span className="flex items-center gap-2"><CheckIcon /> 25,000 credits</span>
            <span className="flex items-center gap-2"><CheckIcon /> Unlimited documents</span>
            <span className="flex items-center gap-2"><CheckIcon /> Priority assistance</span>
          </div>
        </div>
      </section>

      {/* ================= PROMPT FORM ================= */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white shadow-sm"
      >

        {/* Form Header */}
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">

          <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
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

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">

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
                    ? 'bg-red-50 text-red-600'
                    : 'bg-white text-slate-500'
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
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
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
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">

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
                    ? 'bg-red-50 text-red-600'
                    : 'bg-white text-slate-500'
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
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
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
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">

            <div className="mb-3 flex items-start justify-between gap-4">

              <div className="flex gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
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
                    ? 'bg-red-50 text-red-600'
                    : 'bg-white text-slate-500'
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
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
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
          <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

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
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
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