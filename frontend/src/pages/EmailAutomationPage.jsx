import { useEffect, useMemo, useState } from 'react'

import {
  getEmailAutomations,
  createEmailAutomation,
  updateEmailAutomation,
  deleteEmailAutomation,
  activateEmailAutomation,
  pauseEmailAutomation,
  scheduleEmailAutomation,
  generateEmailContent,
  sendTestEmail,
  sendEmailCampaign,
} from '../services/emailAutomationService'

import {
  getProductCatalogue,
  normalizeProductImageUrl,
} from '../services/productService'


/* =========================================================
   ICONS
========================================================= */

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


function BoxIcon() {
  return (
    <svg
      className="h-6 w-6 text-slate-300"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M21 8l-9-5-9 5 9 5 9-5z" />
      <path d="M3 8v8l9 5 9-5V8" />
      <path d="M12 13v8" />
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


function XIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}


/* =========================================================
   CONSTANTS
========================================================= */

const CAMPAIGN_TYPES = [
  {
    value: 'auto',
    label: 'Auto-detect (AI)',
  },
  {
    value: 'promotional_sale',
    label: 'Promotional Sale',
  },
  {
    value: 'limited_offer',
    label: 'Limited-Time Offer',
  },
  {
    value: 'product_launch',
    label: 'Product Launch',
  },
  {
    value: 'product_announcement',
    label: 'Product Announcement',
  },
  {
    value: 'festival_campaign',
    label: 'Festival Campaign',
  },
  {
    value: 'welcome_email',
    label: 'Welcome Email',
  },
  {
    value: 'newsletter',
    label: 'Newsletter',
  },
  {
    value: 're_engagement',
    label: 'Re-engagement',
  },
  {
    value: 'abandoned_cart',
    label: 'Abandoned Cart',
  },
  {
    value: 'custom',
    label: 'Custom Campaign',
  },
]


const AUDIENCES = [
  {
    value: 'all_customers',
    label: 'All Customers',
  },
  {
    value: 'existing_customers',
    label: 'Existing Customers',
  },
  {
    value: 'leads',
    label: 'Leads',
  },
  {
    value: 'engaged_customers',
    label: 'Engaged Customers',
  },
  {
    value: 'inactive_customers',
    label: 'Inactive Customers',
  },
]


const INITIAL_FORM = {
  name: '',
  campaignType: 'auto',
  audience: 'all_customers',
  offer: '',
  instruction: '',
  emailSubject: '',
  emailContent: '',
  scheduleAt: '',
}


/* =========================================================
   COMPONENT
========================================================= */

export default function EmailAutomationPage() {

  const [automations, setAutomations] = useState([])

  const [form, setForm] = useState(INITIAL_FORM)

  const [testEmail, setTestEmail] = useState('')

  const [loading, setLoading] = useState(true)

  const [saving, setSaving] = useState(false)

  const [generating, setGenerating] = useState(false)

  const [sendingTest, setSendingTest] = useState(false)

  const [sendingCampaign, setSendingCampaign] = useState(false)

  const [error, setError] = useState('')

  const [success, setSuccess] = useState('')

  const [showPreview, setShowPreview] = useState(false)

  const [catalogueProducts, setCatalogueProducts] = useState([])

  const [selectedProductIds, setSelectedProductIds] = useState([])

  const [catalogueLoading, setCatalogueLoading] = useState(true)

  const [generationMeta, setGenerationMeta] = useState(null)


  /* =======================================================
     LOAD CAMPAIGNS
  ======================================================= */

  async function loadAutomations() {
    try {
      setLoading(true)
      setError('')

      const data = await getEmailAutomations()

      setAutomations(data || [])

    } catch (err) {

      setError(
        err?.message ||
        'Unable to load email campaigns.'
      )

    } finally {

      setLoading(false)

    }
  }


  useEffect(() => {
    loadAutomations()
    loadCatalogue()
  }, [])


  /* =======================================================
     LOAD PRODUCT CATALOGUE
  ======================================================= */

  async function loadCatalogue() {
    try {
      setCatalogueLoading(true)

      const { data, error } =
        await getProductCatalogue()

      if (!error && data) {
        setCatalogueProducts(
          data.products || []
        )
      }
    } catch {
      // catalogue is non-blocking for generation
    } finally {
      setCatalogueLoading(false)
    }
  }


  function toggleProduct(productId) {
    setSelectedProductIds((current) =>
      current.includes(productId)
        ? current.filter(
            (id) => id !== productId
          )
        : [...current, productId]
    )
  }


  /* =======================================================
     FORM HELPERS
  ======================================================= */

  function updateField(field, value) {

    setForm((current) => ({
      ...current,
      [field]: value,
    }))

  }


  function resetForm() {

    setForm(INITIAL_FORM)

    setShowPreview(false)

    setSelectedProductIds([])

    setGenerationMeta(null)

  }


  /* =======================================================
     GENERATE EMAIL WITH AI
  ======================================================= */

  async function handleGenerate() {

    if (!form.instruction.trim()) {

      setError(
        'Please enter instructions for the AI.'
      )

      return

    }


    try {

      setGenerating(true)

      setError('')

      setSuccess('')


      const result =
        await generateEmailContent({

          campaignType:
            form.campaignType,

          audience:
            form.audience,

          productIds:
            selectedProductIds,

          offer:
            form.offer,

          instruction:
            form.instruction,

        })


      updateField(
        'campaignType',
        result?.campaign_type ||
          form.campaignType
      )


      setGenerationMeta(result || null)


      updateField(
        'emailSubject',
        result?.subject || ''
      )


      updateField(
        'emailContent',
        result?.content || ''
      )


      setShowPreview(true)


      setSuccess(
        'Email generated successfully.'
      )


    } catch (err) {

      setError(
        err?.message ||
        'Unable to generate email.'
      )

    } finally {

      setGenerating(false)

    }

  }


  /* =======================================================
     CREATE CAMPAIGN
  ======================================================= */

  async function handleCreate(event) {

    event.preventDefault()


    if (!form.name.trim()) {

      setError(
        'Please enter a campaign name.'
      )

      return

    }


    if (!form.instruction.trim()) {

      setError(
        'Please enter campaign instructions.'
      )

      return

    }


    if (!form.emailSubject.trim()) {

      setError(
        'Please generate or enter an email subject.'
      )

      return

    }


    if (!form.emailContent.trim()) {

      setError(
        'Please generate or enter email content.'
      )

      return

    }


    try {

      setSaving(true)

      setError('')

      setSuccess('')


      const created =
        await createEmailAutomation({

          name:
            form.name,

          campaign_type:
            form.campaignType,

          audience:
            form.audience,

          product_id:
            null,

          offer:
            form.offer || null,

          instruction:
            form.instruction,

          schedule_at:
            form.scheduleAt
              ? new Date(
                  form.scheduleAt
                ).toISOString()
              : null,

          email_subject:
            form.emailSubject,

          email_content:
            form.emailContent,

          status:
            form.scheduleAt
              ? 'scheduled'
              : 'draft',

        })


      setAutomations(
        (current) => [
          created,
          ...current,
        ]
      )


      resetForm()


      setSuccess(
        'Email marketing campaign created successfully.'
      )


    } catch (err) {

      setError(
        err?.message ||
        'Unable to create campaign.'
      )

    } finally {

      setSaving(false)

    }

  }


  /* =======================================================
     SEND CAMPAIGN TO DATABASE CUSTOMERS
  ======================================================= */

  async function handleSendCampaign() {

    if (!form.emailSubject.trim()) {

      setError(
        'Email subject is required before sending.'
      )

      return

    }


    if (!form.emailContent.trim()) {

      setError(
        'Email content is required before sending.'
      )

      return

    }


    const confirmed =
      window.confirm(
        'Send this campaign to all opted-in customers with an email address?'
      )


    if (!confirmed) {
      return
    }


    try {

      setSendingCampaign(true)

      setError('')

      setSuccess('')


      const result =
        await sendEmailCampaign({

          subject:
            form.emailSubject,

          content:
            form.emailContent,

        })


      const sentCount =
        result?.sent_count ?? 0

      const failedCount =
        result?.failed_count ?? 0

      const totalRecipients =
        result?.total_recipients ?? 0


      if (failedCount > 0) {

        setSuccess(
          `Campaign processed: ${sentCount} sent, ${failedCount} failed, out of ${totalRecipients} recipient(s).`
        )

      } else {

        setSuccess(
          `Campaign sent successfully to ${sentCount} customer(s).`
        )

      }


    } catch (err) {

      setError(
        err?.message ||
        'Unable to send campaign.'
      )

    } finally {

      setSendingCampaign(false)

    }

  }


  /* =======================================================
     DELETE
  ======================================================= */

  async function handleDelete(automationId) {

    const confirmed =
      window.confirm(
        'Are you sure you want to delete this campaign?'
      )


    if (!confirmed) {
      return
    }


    try {

      setError('')

      setSuccess('')


      await deleteEmailAutomation(
        automationId
      )


      setAutomations(
        (current) =>
          current.filter(
            (item) =>
              item.id !== automationId
          )
      )


      setSuccess(
        'Campaign deleted successfully.'
      )


    } catch (err) {

      setError(
        err?.message ||
        'Unable to delete campaign.'
      )

    }

  }


  /* =======================================================
     TOGGLE ACTIVE / PAUSED
  ======================================================= */

  async function handleToggle(automation) {

    try {

      setError('')

      setSuccess('')


      let updated


      if (
        automation.status ===
        'active'
      ) {

        updated =
          await pauseEmailAutomation(
            automation.id
          )

      } else {

        updated =
          await activateEmailAutomation(
            automation.id
          )

      }


      setAutomations(
        (current) =>
          current.map(
            (item) =>
              item.id === automation.id
                ? {
                    ...item,
                    ...updated,
                  }
                : item
          )
      )


      setSuccess(
        automation.status === 'active'
          ? 'Campaign paused.'
          : 'Campaign activated.'
      )


    } catch (err) {

      setError(
        err?.message ||
        'Unable to update campaign.'
      )

    }

  }


  /* =======================================================
     SCHEDULE
  ======================================================= */

  async function handleSchedule(automation) {

    const scheduleAt =
      window.prompt(
        'Enter schedule date and time. Example: 2026-09-10T10:00'
      )


    if (!scheduleAt) {
      return
    }


    try {

      const updated =
        await scheduleEmailAutomation(
          automation.id,
          new Date(
            scheduleAt
          ).toISOString()
        )


      setAutomations(
        (current) =>
          current.map(
            (item) =>
              item.id === automation.id
                ? {
                    ...item,
                    ...updated,
                  }
                : item
          )
      )


      setSuccess(
        'Campaign scheduled successfully.'
      )


    } catch (err) {

      setError(
        err?.message ||
        'Unable to schedule campaign.'
      )

    }

  }


  /* =======================================================
     TEST EMAIL
  ======================================================= */

  async function handleTestEmail() {

    if (!testEmail.trim()) {

      setError(
        'Enter a test email address.'
      )

      return

    }


    if (!form.emailSubject.trim()) {

      setError(
        'Email subject is required.'
      )

      return

    }


    if (!form.emailContent.trim()) {

      setError(
        'Email content is required.'
      )

      return

    }


    try {

      setSendingTest(true)

      setError('')

      setSuccess('')


      await sendTestEmail({

        email:
          testEmail,

        subject:
          form.emailSubject,

        content:
          form.emailContent,

      })


      setSuccess(
        'Test email sent successfully.'
      )


    } catch (err) {

      setError(
        err?.message ||
        'Unable to send test email.'
      )

    } finally {

      setSendingTest(false)

    }

  }


  /* =======================================================
     SORT
  ======================================================= */

  const sortedAutomations =
    useMemo(
      () =>
        [...automations].sort(
          (a, b) =>
            new Date(
              b.created_at
            ) -
            new Date(
              a.created_at
            )
        ),
      [automations]
    )


  const activeCount =
    automations.filter(
      (item) =>
        item.status === 'active'
    ).length


  const scheduledCount =
    automations.filter(
      (item) =>
        item.status === 'scheduled'
    ).length


  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* =================================================
          HEADER
      ================================================= */}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">

              <SparklesIcon />

              AI EMAIL MARKETING

            </div>


            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">

              Create marketing campaigns
              that feel like your brand.

            </h1>


            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">

              Create promotional campaigns,
              launch new products, announce offers,
              and let Brand-E's AI help write
              emails using your brand context.

            </p>

          </div>


          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">

            <MailIcon />

          </div>

        </div>

      </section>


      {/* =================================================
          ALERTS
      ================================================= */}

      {error && (

        <div className="flex items-start justify-between gap-4 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700">

          <span>
            {error}
          </span>


          <button
            type="button"
            onClick={() =>
              setError('')
            }
          >
            <XIcon />
          </button>

        </div>

      )}


      {success && (

        <div className="flex items-start justify-between gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">

          <span>
            {success}
          </span>


          <button
            type="button"
            onClick={() =>
              setSuccess('')
            }
          >
            <XIcon />
          </button>

        </div>

      )}


      {/* =================================================
          STATS
      ================================================= */}

      <section className="grid gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <p className="text-xs font-medium text-slate-500">
            Total campaigns
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {automations.length}
          </p>

        </div>


        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <p className="text-xs font-medium text-slate-500">
            Active campaigns
          </p>

          <p className="mt-2 text-2xl font-bold text-violet-600">
            {activeCount}
          </p>

        </div>


        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <p className="text-xs font-medium text-slate-500">
            Scheduled
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {scheduledCount}
          </p>

        </div>

      </section>


      {/* =================================================
          CREATE CAMPAIGN
      ================================================= */}

      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-6 py-5 sm:px-7">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">

              <PlusIcon />

            </div>


            <div>

              <h2 className="font-semibold text-slate-900">
                Create Marketing Campaign
              </h2>

              <p className="text-sm text-slate-500">
                Create a promotional email for your audience.
              </p>

            </div>

          </div>

        </div>


        <form
          onSubmit={handleCreate}
          className="space-y-6 p-6 sm:p-7"
        >

          {/* CAMPAIGN NAME */}

          <div>

            <label className="mb-2 block text-sm font-medium text-slate-700">
              Campaign name
            </label>


            <input
              type="text"
              value={form.name}
              onChange={(event) =>
                updateField(
                  'name',
                  event.target.value
                )
              }
              placeholder="Summer Sale — 50% OFF"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />

          </div>


          {/* TYPE + AUDIENCE */}

          <div className="grid gap-4 md:grid-cols-2">

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Campaign type
              </label>


              <select
                value={form.campaignType}
                onChange={(event) =>
                  updateField(
                    'campaignType',
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:bg-white"
              >

                {CAMPAIGN_TYPES.map(
                  (type) => (

                    <option
                      key={type.value}
                      value={type.value}
                    >
                      {type.label}
                    </option>

                  )
                )}

              </select>

            </div>


            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Audience
              </label>


              <select
                value={form.audience}
                onChange={(event) =>
                  updateField(
                    'audience',
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:bg-white"
              >

                {AUDIENCES.map(
                  (audience) => (

                    <option
                      key={audience.value}
                      value={audience.value}
                    >
                      {audience.label}
                    </option>

                  )
                )}

              </select>

            </div>

          </div>


          {/* PRODUCT */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

            <div className="mb-4">

              <p className="font-semibold text-slate-800">
                Product & Offer
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Products are pulled from your Product Catalogue
                module, so emails always use real names, prices
                and images.
              </p>

            </div>


            <div>

              <label className="mb-2 block text-xs font-medium text-slate-600">
                Offer
              </label>


              <input
                type="text"
                value={form.offer}
                onChange={(event) =>
                  updateField(
                    'offer',
                    event.target.value
                  )
                }
                placeholder="e.g. 50% OFF, Buy 1 Get 1 Free"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-400 md:max-w-md"
              />

            </div>


            <div className="mt-5">

              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">

                <label className="text-xs font-medium text-slate-600">
                  Products from your catalogue
                </label>


                {selectedProductIds.length > 0 && (

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedProductIds([])
                    }
                    className="text-xs font-medium text-violet-600 hover:text-violet-700"
                  >

                    Clear selection (
                    {selectedProductIds.length}
                    )

                  </button>

                )}

              </div>


              <p className="mb-3 text-xs text-slate-500">
                Select the products to feature, or leave
                empty and the AI will pick the most relevant
                ones from your catalogue automatically.
              </p>


              {catalogueLoading && (

                <p className="text-xs text-slate-400">
                  Loading your catalogue...
                </p>

              )}


              {!catalogueLoading &&
                catalogueProducts.length === 0 && (

                  <p className="rounded-xl bg-white px-4 py-3 text-xs text-slate-500">
                    No products in your catalogue yet. Add
                    products in the Product Catalogue module
                    — the AI will then use them in your
                    emails.
                  </p>

                )}


              {catalogueProducts.length > 0 && (

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">

                  {catalogueProducts.map(
                    (product) => {

                      const isSelected =
                        selectedProductIds.includes(
                          product.id
                        )


                      return (

                        <button
                          key={product.id}
                          type="button"
                          onClick={() =>
                            toggleProduct(
                              product.id
                            )
                          }
                          className={`flex flex-col overflow-hidden rounded-xl border bg-white text-left transition ${
                            isSelected
                              ? 'border-violet-500 ring-2 ring-violet-200'
                              : 'border-slate-200 hover:border-violet-300'
                          }`}
                        >

                          <div className="flex h-20 w-full items-center justify-center overflow-hidden bg-slate-50">

                            {product.imageUrl ? (

                              <img
                                src={normalizeProductImageUrl(
                                  product.imageUrl
                                )}
                                alt={product.name}
                                className="h-full w-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display =
                                    'none'
                                }}
                              />

                            ) : (

                              <BoxIcon />

                            )}

                          </div>


                          <div className="flex flex-1 flex-col gap-0.5 p-2.5">

                            <p className="truncate text-xs font-semibold text-slate-800">

                              {product.name}

                            </p>


                            <p className="text-[11px] text-slate-500">

                              {product.currency}{' '}
                              {Number(
                                product.price
                              ).toLocaleString()}

                            </p>


                            <span
                              className={`mt-1 w-fit rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                                isSelected
                                  ? 'bg-violet-100 text-violet-700'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >

                              {isSelected
                                ? 'Selected'
                                : 'Select'}

                            </span>

                          </div>

                        </button>

                      )

                    }
                  )}

                </div>

              )}

            </div>

          </div>


          {/* AI INSTRUCTION */}

          <div>

            <div className="mb-2 flex items-center justify-between">

              <label className="text-sm font-medium text-slate-700">
                AI campaign instruction
              </label>


              <span className="flex items-center gap-1 text-xs font-medium text-violet-600">

                <SparklesIcon />

                AI-powered

              </span>

            </div>


            <textarea
              rows={5}
              value={form.instruction}
              onChange={(event) =>
                updateField(
                  'instruction',
                  event.target.value
                )
              }
              placeholder="Example: Create an exciting email announcing 50% OFF on our moisturizer. Make it premium, friendly and urgent without sounding spammy. Include a strong call to action."
              className="w-full resize-none rounded-2xl border border-violet-200 bg-violet-50/40 px-4 py-4 text-sm leading-6 outline-none placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />


            <div className="mt-2 flex justify-between text-xs text-slate-400">

              <span>
                Brand-E can use your existing brand knowledge.
              </span>

              <span>
                {form.instruction.length}
              </span>

            </div>

          </div>


          {/* GENERATE */}

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <SparklesIcon />

              {generating
                ? 'Generating...'
                : 'Generate Email with AI'}

            </button>

          </div>


          {/* GENERATION META */}

          {generationMeta && (

            <div className="rounded-2xl border border-violet-200 bg-violet-50/60 px-5 py-4 text-sm text-slate-700">

              <p className="flex flex-wrap items-center gap-2">

                <span className="font-semibold text-slate-900">
                  Campaign type:
                </span>

                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                  {generationMeta.campaign_type_label ||
                    getCampaignTypeLabel(
                      generationMeta.campaign_type
                    )}
                </span>

                {generationMeta.type_source ===
                  'ai' && (
                  <span className="text-xs text-violet-600">
                    detected automatically by AI
                  </span>
                )}

              </p>


              {generationMeta.products_used &&
                generationMeta.products_used.length >
                  0 && (
                  <p className="mt-2 text-xs text-slate-500">
                    Products used from your catalogue:{' '}
                    {generationMeta.products_used
                      .map(
                        (product) =>
                          product.name
                      )
                      .join(', ')}
                  </p>
                )}

            </div>

          )}


          {/* EMAIL EDITOR */}

          {(showPreview ||
            form.emailSubject ||
            form.emailContent) && (

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

              <div className="mb-5 flex items-center justify-between">

                <div>

                  <h3 className="font-semibold text-slate-900">
                    Email Content
                  </h3>

                  <p className="text-xs text-slate-500">
                    Review and edit the AI-generated email
                    before creating the campaign.
                  </p>

                </div>


                <button
                  type="button"
                  onClick={() =>
                    setShowPreview(
                      !showPreview
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600"
                >

                  {showPreview
                    ? 'Hide Preview'
                    : 'Show Preview'}

                </button>

              </div>


              <div className="space-y-4">

                <div>

                  <label className="mb-2 block text-xs font-medium text-slate-600">
                    Email subject
                  </label>


                  <input
                    type="text"
                    value={
                      form.emailSubject
                    }
                    onChange={(event) =>
                      updateField(
                        'emailSubject',
                        event.target.value
                      )
                    }
                    placeholder="Your exclusive 50% OFF offer is here"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium outline-none focus:border-violet-400"
                  />

                </div>


                <div>

                  <label className="mb-2 block text-xs font-medium text-slate-600">
                    Email body
                  </label>


                  <textarea
                    rows={12}
                    value={
                      form.emailContent
                    }
                    onChange={(event) =>
                      updateField(
                        'emailContent',
                        event.target.value
                      )
                    }
                    placeholder="Your email content..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-violet-400"
                  />

                </div>

              </div>


              {/* EMAIL PREVIEW */}

              {showPreview && (

                <div className="mt-6">

                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Preview
                  </p>


                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">

                      <p className="text-[11px] text-slate-400">
                        Subject
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {form.emailSubject ||
                          'Email subject'}
                      </p>

                    </div>


                    <div className="px-6 py-8">

                      <div className="mx-auto max-w-2xl">

                        <div className="mb-7 text-center">

                          <p className="text-xs font-bold tracking-[0.2em] text-violet-600">
                            {getCampaignBadge(
                              form.campaignType
                            )}
                          </p>


                          {form.offer && (

                            <h2 className="mt-3 text-3xl font-bold text-slate-900">
                              {form.offer}
                            </h2>

                          )}

                        </div>


                        <div className="whitespace-pre-wrap text-sm leading-7 text-slate-600">

                          {form.emailContent ||
                            'Your email content will appear here.'}

                        </div>


                        <div className="mt-7 text-center">

                          <button
                            type="button"
                            className="rounded-xl bg-violet-600 px-7 py-3 text-sm font-semibold text-white"
                          >
                            SHOP NOW
                          </button>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>

              )}

            </div>

          )}


          {/* SCHEDULE */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

            <div className="mb-4 flex items-center gap-3">

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-violet-600 shadow-sm">

                <CalendarIcon />

              </div>


              <div>

                <p className="font-semibold text-slate-800">
                  Schedule Campaign
                </p>

                <p className="text-xs text-slate-500">
                  Leave empty to save as a draft.
                </p>

              </div>

            </div>


            <input
              type="datetime-local"
              value={
                form.scheduleAt
              }
              onChange={(event) =>
                updateField(
                  'scheduleAt',
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-400 md:max-w-md"
            />

          </div>


          {/* CREATE + SEND */}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">

            <button
              type="submit"
              disabled={saving || sendingCampaign}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <PlusIcon />

              {saving
                ? 'Creating...'
                : 'Create Campaign'}

            </button>


            <button
              type="button"
              onClick={handleSendCampaign}
              disabled={
                sendingCampaign ||
                saving ||
                !form.emailSubject.trim() ||
                !form.emailContent.trim()
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <SendIcon />

              {sendingCampaign
                ? 'Sending Campaign...'
                : 'Send Campaign to Customers'}

            </button>

          </div>

        </form>

      </section>


      {/* =================================================
          TEST EMAIL
      ================================================= */}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">

        <div className="mb-5 flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">

            <SendIcon />

          </div>


          <div>

            <h2 className="font-semibold text-slate-900">
              Test Your Email
            </h2>

            <p className="text-sm text-slate-500">
              Send the current email to yourself before launching.
            </p>

          </div>

        </div>


        <div className="flex flex-col gap-3 sm:flex-row">

          <input
            type="email"
            value={testEmail}
            onChange={(event) =>
              setTestEmail(
                event.target.value
              )
            }
            placeholder="your@email.com"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:bg-white"
          />


          <button
            type="button"
            onClick={handleTestEmail}
            disabled={sendingTest}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >

            <SendIcon />

            {sendingTest
              ? 'Sending...'
              : 'Send Test Email'}

          </button>

        </div>

      </section>


      {/* =================================================
          CAMPAIGNS
      ================================================= */}

      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 sm:px-7">

          <div>

            <h2 className="font-semibold text-slate-900">
              Your Marketing Campaigns
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage your email marketing campaigns.
            </p>

          </div>


          <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-slate-100 px-2 text-xs font-semibold text-slate-600">

            {automations.length}

          </div>

        </div>


        <div className="p-6 sm:p-7">

          {loading && (

            <div className="py-12 text-center text-sm text-slate-500">
              Loading campaigns...
            </div>

          )}


          {!loading &&
            sortedAutomations.length === 0 && (

              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">

                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">

                  <MailIcon />

                </div>


                <h3 className="font-semibold text-slate-800">
                  No campaigns yet
                </h3>


                <p className="mt-1 text-sm text-slate-500">
                  Create your first marketing campaign above.
                </p>

              </div>

            )}


          <div className="space-y-4">

            {sortedAutomations.map(
              (automation) => (

                <div
                  key={automation.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-violet-200 hover:bg-white hover:shadow-sm"
                >

                  <div className="flex flex-col gap-5">

                    {/* HEADER */}

                    <div className="flex items-start justify-between gap-4">

                      <div className="flex min-w-0 gap-4">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">

                          <MailIcon />

                        </div>


                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-2">

                            <h3 className="font-semibold text-slate-900">
                              {automation.name}
                            </h3>


                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                automation.status ===
                                'active'
                                  ? 'bg-emerald-50 text-emerald-600'
                                  : automation.status ===
                                    'scheduled'
                                  ? 'bg-blue-50 text-blue-600'
                                  : 'bg-slate-200 text-slate-500'
                              }`}
                            >

                              {automation.status ===
                              'active'
                                ? '● Active'
                                : automation.status ===
                                  'scheduled'
                                ? 'Scheduled'
                                : automation.status ===
                                  'draft'
                                ? 'Draft'
                                : 'Paused'}

                            </span>

                          </div>


                          <p className="mt-1 text-xs text-slate-400">

                            {automation.campaign_type ||
                              'Marketing Campaign'}

                            {' · '}

                            {automation.audience ||
                              'Audience not specified'}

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


                    {/* DETAILS */}

                    <div className="grid gap-3 md:grid-cols-3">

                      <div className="rounded-xl bg-white p-4">

                        <div className="flex items-center gap-2 text-violet-600">

                          <CalendarIcon />

                          <span className="text-[10px] font-semibold uppercase tracking-wide">
                            Schedule
                          </span>

                        </div>


                        <p className="mt-2 text-xs font-medium text-slate-700">

                          {automation.schedule_at
                            ? new Date(
                                automation.schedule_at
                              ).toLocaleString()
                            : 'Not scheduled'}

                        </p>

                      </div>


                      <div className="rounded-xl bg-white p-4">

                        <div className="flex items-center gap-2 text-violet-600">

                          <UsersIcon />

                          <span className="text-[10px] font-semibold uppercase tracking-wide">
                            Audience
                          </span>

                        </div>


                        <p className="mt-2 text-xs font-medium text-slate-700">

                          {getAudienceLabel(
                            automation.audience
                          )}

                        </p>

                      </div>


                      <div className="rounded-xl bg-white p-4">

                        <div className="flex items-center gap-2 text-violet-600">

                          <SparklesIcon />

                          <span className="text-[10px] font-semibold uppercase tracking-wide">
                            Offer
                          </span>

                        </div>


                        <p className="mt-2 text-xs font-medium text-slate-700">

                          {automation.offer ||
                            'No offer specified'}

                        </p>

                      </div>

                    </div>


                    {/* SUBJECT */}

                    {automation.email_subject && (

                      <div className="rounded-xl bg-white p-4">

                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          Email subject
                        </p>


                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {automation.email_subject}
                        </p>

                      </div>

                    )}


                    {/* ACTIONS */}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">

                      <p className="text-xs text-slate-400">

                        Created{' '}

                        {automation.created_at
                          ? new Date(
                              automation.created_at
                            ).toLocaleDateString()
                          : 'recently'}

                      </p>


                      <div className="flex flex-wrap gap-2">

                        <button
                          type="button"
                          onClick={() =>
                            handleSchedule(
                              automation
                            )
                          }
                          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >

                          <CalendarIcon />

                          Schedule

                        </button>


                        <button
                          type="button"
                          onClick={() =>
                            handleToggle(
                              automation
                            )
                          }
                          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${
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
   HELPERS
========================================================= */

function getAudienceLabel(value) {

  const found =
    AUDIENCES.find(
      (item) =>
        item.value === value
    )


  return (
    found?.label ||
    value ||
    'Audience'
  )

}


function getCampaignTypeLabel(value) {

  const found =
    CAMPAIGN_TYPES.find(
      (item) =>
        item.value === value
    )


  return (
    found?.label ||
    value ||
    'Custom Campaign'
  )

}


function getCampaignBadge(value) {

  const badges = {
    promotional_sale: 'SPECIAL OFFER',
    limited_offer: 'LAST CHANCE',
    product_launch: 'JUST ARRIVED',
    product_announcement: 'NEWS',
    festival_campaign: "SEASON'S GREETINGS",
    welcome_email: 'WELCOME',
    newsletter: 'INSIDE THIS EDITION',
    re_engagement: 'WE MISSED YOU',
    abandoned_cart: 'YOUR CART',
  }


  return (
    badges[value] ||
    'BRAND-E CAMPAIGN'
  )

}