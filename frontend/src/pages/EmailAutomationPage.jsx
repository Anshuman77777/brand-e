import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  createEmailAutomation,
  deleteEmailAutomation,
  getUserEmailAutomations,
  updateEmailAutomation,
} from '../services/emailAutomationService'

function MailIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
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

function SparklesIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m12 3-1.2 4.2L7 8.5l3.8 1.3L12 14l1.2-4.2L17 8.5l-3.8-1.3L12 3Z" />
      <path d="m19 13-.7 2.3L16 16l2.3.7L19 19l.7-2.3L22 16l-2.3-.7L19 13Z" />
      <path d="m5 14-.6 2L2 16.5l2.4.5L5 19l.6-2 2.4-.5-2.4-.5L5 14Z" />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 9h18" />
    </svg>
  )
}

function UsersIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M8 5v14M16 5v14" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  )
}

export default function EmailAutomationPage() {
  const { session } = useAuth()
  const userId = session?.user?.id

  const [automations, setAutomations] = useState([])

  const [name, setName] = useState('')
  const [instruction, setInstruction] = useState('')
  const [schedule, setSchedule] = useState('Every Monday')
  const [time, setTime] = useState('10:00')
  const [audience, setAudience] = useState('All subscribers')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadAutomations = async () => {
    if (!userId) return

    setLoading(true)
    setError('')

    const { data, error: fetchError } =
      await getUserEmailAutomations(userId)

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setAutomations(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadAutomations()
  }, [userId])

  const handleCreate = async (event) => {
    event.preventDefault()

    if (!userId) return

    if (!name || !instruction) {
      setError('Please enter an automation name and AI instruction.')
      return
    }

    setLoading(true)
    setError('')

    const { data, error: createError } =
      await createEmailAutomation({
        user_id: userId,
        name,
        instruction,
        schedule,
        time,
        audience,
        status: 'active',
        email_subject: generateSubject(instruction),
        email_content: generateEmail(instruction),
      })

    if (createError) {
      setError(createError.message)
      setLoading(false)
      return
    }

    setAutomations((current) => [data, ...current])

    setName('')
    setInstruction('')
    setSchedule('Every Monday')
    setTime('10:00')
    setAudience('All subscribers')

    setLoading(false)
  }

  const handleDelete = async (automationId) => {
    if (!userId) return

    setLoading(true)
    setError('')

    const { error: deleteError } =
      await deleteEmailAutomation(
        automationId,
        userId
      )

    if (deleteError) {
      setError(deleteError.message)
      setLoading(false)
      return
    }

    setAutomations((current) =>
      current.filter(
        (automation) => automation.id !== automationId
      )
    )

    setLoading(false)
  }

  const handleToggle = async (automation) => {
    if (!userId) return

    const newStatus =
      automation.status === 'active'
        ? 'paused'
        : 'active'

    setLoading(true)
    setError('')

    const { data, error: updateError } =
      await updateEmailAutomation(
        automation.id,
        userId,
        {
          status: newStatus,
        }
      )

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    setAutomations((current) =>
      current.map((item) =>
        item.id === automation.id
          ? { ...item, ...data }
          : item
      )
    )

    setLoading(false)
  }

  const sortedAutomations = useMemo(
    () =>
      [...automations].sort(
        (a, b) =>
          new Date(b.created_at) -
          new Date(a.created_at)
      ),
    [automations]
  )

  const activeCount = automations.filter(
    (item) => item.status === 'active'
  ).length

  const userName =
    session?.user?.email?.split('@')[0] || 'there'

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* ================= HEADER ================= */}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-600">
              <SparklesIcon />
              AI EMAIL AUTOMATION
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Automate your marketing emails.
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Tell Brand-e what you want to send and when.
              Your brand voice and instructions can be used
              to create automated emails for your subscribers.
            </p>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
            <MailIcon />
          </div>

        </div>

      </section>

      {/* ================= STATS ================= */}

      <section className="grid gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Total automations
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {automations.length}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Created in your workspace
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Active automations
          </p>

          <p className="mt-2 text-2xl font-bold text-violet-600">
            {activeCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Currently running
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Email audience
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            —
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Connect your subscriber list
          </p>
        </div>

      </section>

      {/* ================= CREATE AUTOMATION ================= */}

      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-6 py-5 sm:px-7">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <SparklesIcon />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Create Email Automation
              </h3>

              <p className="text-sm text-slate-500">
                Tell Brand-e what you want to automate.
              </p>
            </div>

          </div>

        </div>

        <form
          onSubmit={handleCreate}
          className="space-y-6 p-6 sm:p-7"
        >

          {/* AUTOMATION NAME */}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Automation name
            </label>

            <input
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="e.g. Monday 50% OFF"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />
          </div>

          {/* AI INSTRUCTION */}

          <div>

            <label className="mb-2 block text-sm font-medium text-slate-700">
              What should Brand-e do?
            </label>

            <div className="rounded-2xl border border-violet-200 bg-violet-50/40 p-4 focus-within:ring-4 focus-within:ring-violet-100">

              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-violet-600">
                <SparklesIcon />
                AI instructions
              </div>

              <textarea
                rows={5}
                value={instruction}
                onChange={(event) =>
                  setInstruction(event.target.value)
                }
                placeholder="Example: Every Monday, send all users who have given their email a 50% OFF sale email. Make it exciting, urgent and consistent with my brand voice."
                className="w-full resize-none border-0 bg-transparent text-sm leading-6 text-slate-900 outline-none placeholder:text-slate-400"
              />

              <div className="mt-2 flex flex-col gap-2 border-t border-violet-100 pt-3 text-xs text-slate-400 sm:flex-row sm:justify-between">
                <span>
                  Brand-e will use your brand knowledge.
                </span>

                <span>
                  {instruction.length} characters
                </span>
              </div>

            </div>

          </div>

          {/* WORKFLOW */}

          <div>

            <p className="mb-3 text-sm font-medium text-slate-700">
              Automation workflow
            </p>

            <div className="grid gap-3 md:grid-cols-3">

              {/* WHEN */}

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <CalendarIcon />
                </div>

                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  When
                </p>

                <div className="mt-2 flex gap-2">

                  <select
                    value={schedule}
                    onChange={(event) =>
                      setSchedule(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-violet-400"
                  >
                    <option>Every Monday</option>
                    <option>Every Tuesday</option>
                    <option>Every Wednesday</option>
                    <option>Every Thursday</option>
                    <option>Every Friday</option>
                    <option>Every Saturday</option>
                    <option>Every Sunday</option>
                    <option>Every day</option>
                  </select>

                </div>

                <input
                  type="time"
                  value={time}
                  onChange={(event) =>
                    setTime(event.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-violet-400"
                />

              </div>

              {/* WHO */}

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <UsersIcon />
                </div>

                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Audience
                </p>

                <select
                  value={audience}
                  onChange={(event) =>
                    setAudience(event.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-violet-400"
                >
                  <option>All subscribers</option>
                  <option>New subscribers</option>
                  <option>Returning customers</option>
                  <option>VIP customers</option>
                  <option>Inactive customers</option>
                </select>

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  Users who have subscribed with their email.
                </p>

              </div>

              {/* AI */}

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <SparklesIcon />
                </div>

                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  AI does
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Generate email
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Uses your brand voice, knowledge and
                  campaign instructions.
                </p>

              </div>

            </div>

          </div>

          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* SUBMIT */}

          <div className="flex justify-end">

            <button
              type="submit"
              disabled={
                loading ||
                !name ||
                !instruction
              }
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PlusIcon />

              {loading
                ? 'Creating...'
                : 'Create Automation'}
            </button>

          </div>

        </form>

      </section>

      {/* ================= AI PREVIEW ================= */}

      {instruction && (
        <section className="rounded-3xl border border-violet-100 bg-violet-50/40 p-6 shadow-sm sm:p-7">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
              <SparklesIcon />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                AI Email Preview
              </h3>

              <p className="text-sm text-slate-500">
                This is how Brand-e could turn your instruction
                into an email.
              </p>
            </div>

          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">

              <p className="text-xs text-slate-400">
                Subject
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-900">
                {generateSubject(instruction)}
              </p>

            </div>

            <div className="px-6 py-8 text-center">

              <p className="text-xs font-bold tracking-[0.2em] text-violet-600">
                MONDAY SALE
              </p>

              <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                GET 50% OFF
              </h3>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
                Start your week with something special.
                Enjoy an exclusive offer from our brand
                for a limited time.
              </p>

              <button
                type="button"
                className="mt-5 rounded-xl bg-violet-600 px-6 py-3 text-xs font-semibold text-white"
              >
                SHOP NOW
              </button>

              <p className="mt-4 text-xs text-slate-400">
                Offer ends tonight.
              </p>

            </div>

          </div>

        </section>
      )}

      {/* ================= AUTOMATIONS ================= */}

      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 sm:px-7">

          <div>

            <h3 className="font-semibold text-slate-900">
              Your Email Automations
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Campaigns that run automatically.
            </p>

          </div>

          <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-slate-100 px-2 text-xs font-semibold text-slate-600">
            {automations.length}
          </div>

        </div>

        <div className="p-6 sm:p-7">

          {loading && automations.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <span className="loading loading-spinner loading-md text-violet-600" />
            </div>
          )}

          {!loading &&
            sortedAutomations.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">

                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
                  <MailIcon />
                </div>

                <h4 className="font-semibold text-slate-800">
                  No automations yet
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  Create your first AI-powered email
                  automation above.
                </p>

              </div>
            )}

          <div className="space-y-3">

            {sortedAutomations.map(
              (automation) => (

                <div
                  key={automation.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-violet-200 hover:bg-white hover:shadow-sm"
                >

                  <div className="flex flex-col gap-4">

                    {/* TOP */}

                    <div className="flex items-start justify-between gap-4">

                      <div className="flex min-w-0 gap-4">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                          <MailIcon />
                        </div>

                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-2">

                            <h4 className="font-semibold text-slate-900">
                              {automation.name}
                            </h4>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                automation.status ===
                                'active'
                                  ? 'bg-emerald-50 text-emerald-600'
                                  : 'bg-slate-200 text-slate-500'
                              }`}
                            >
                              {automation.status ===
                              'active'
                                ? '● Active'
                                : 'Paused'}
                            </span>

                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            Created{' '}
                            {new Date(
                              automation.created_at
                            ).toLocaleDateString()}
                          </p>

                        </div>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(
                            automation.id
                          )
                        }
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                      >
                        <TrashIcon />
                      </button>

                    </div>

                    {/* WORKFLOW */}

                    <div className="grid gap-3 md:grid-cols-3">

                      <div className="rounded-xl bg-white p-3">

                        <div className="flex items-center gap-2 text-violet-600">

                          <CalendarIcon />

                          <span className="text-[10px] font-semibold uppercase tracking-wide">
                            Schedule
                          </span>

                        </div>

                        <p className="mt-2 text-xs font-medium text-slate-700">
                          {automation.schedule}
                        </p>

                        <p className="text-xs text-slate-400">
                          at {automation.time}
                        </p>

                      </div>

                      <div className="rounded-xl bg-white p-3">

                        <div className="flex items-center gap-2 text-violet-600">

                          <UsersIcon />

                          <span className="text-[10px] font-semibold uppercase tracking-wide">
                            Audience
                          </span>

                        </div>

                        <p className="mt-2 text-xs font-medium text-slate-700">
                          {automation.audience}
                        </p>

                      </div>

                      <div className="rounded-xl bg-white p-3">

                        <div className="flex items-center gap-2 text-violet-600">

                          <SparklesIcon />

                          <span className="text-[10px] font-semibold uppercase tracking-wide">
                            AI Instruction
                          </span>

                        </div>

                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                          {automation.instruction}
                        </p>

                      </div>

                    </div>

                    {/* ACTIONS */}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4">

                      <div className="text-xs text-slate-400">
                        AI generates the email using your
                        Brand-e knowledge.
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleToggle(
                            automation
                          )
                        }
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                          automation.status ===
                          'active'
                            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            : 'bg-violet-600 text-white hover:bg-violet-700'
                        }`}
                      >
                        {automation.status ===
                        'active' ? (
                          <>
                            <PauseIcon />
                            Pause
                          </>
                        ) : (
                          <>
                            <PlayIcon />
                            Activate
                          </>
                        )}
                      </button>

                    </div>

                  </div>

                </div>

              )
            )}

          </div>

        </div>

      </section>

    </div>
  )
}

/* =========================================================
   TEMPORARY AI HELPERS
   Replace these with your actual AI generation API later.
========================================================= */

function generateSubject(instruction) {
  const text = instruction.toLowerCase()

  if (
    text.includes('50%') ||
    text.includes('discount') ||
    text.includes('sale')
  ) {
    return '🔥 Your exclusive 50% OFF offer is here'
  }

  if (
    text.includes('welcome') ||
    text.includes('new subscriber')
  ) {
    return 'Welcome to our brand 👋'
  }

  if (
    text.includes('cart') ||
    text.includes('abandon')
  ) {
    return 'You left something behind 🛍️'
  }

  return 'Something special from our brand ✨'
}

function generateEmail(instruction) {
  return `
Start your week with something special.

Discover our latest offer and enjoy an
exclusive experience from our brand.

SHOP NOW

Offer available for a limited time.
`
}