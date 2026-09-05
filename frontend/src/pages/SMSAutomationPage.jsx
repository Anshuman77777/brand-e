import { useEffect, useState } from 'react'

import {
  getSMSAutomations,
  createSMSAutomation,
  deleteSMSAutomation,
  activateSMSAutomation,
  pauseSMSAutomation,
  sendTestSMS,
  generateSMSMessage,
} from '../services/smsAutomationService'


const triggers = [
  {
    value: 'product_question',
    label: 'Customer Asked a Product Question',
  },
  {
    value: 'purchase_not_completed',
    label: 'Purchase Not Completed',
  },
  {
    value: 'customer_needs_followup',
    label: 'Customer Needs Follow-up',
  },
  {
    value: 'engaged_but_inactive',
    label: 'Engaged but Inactive',
  },
  {
    value: 'query_resolution',
    label: 'Query Resolution',
  },
]


export default function SMSAutomationPage() {

  const [automations, setAutomations] = useState([])

  const [form, setForm] = useState({
    name: '',
    trigger: 'product_question',
    delay_hours: 24,
    audience: 'instagram_engaged_sms_opted_in',
    instruction: '',
    message_body: '',
  })

  const [testPhone, setTestPhone] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [sending, setSending] = useState(false)
  const [generating, setGenerating] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')


  // ==========================================================
  // LOAD AUTOMATIONS
  // ==========================================================

  async function loadAutomations() {
    try {
      setLoading(true)
      setError('')

      const data = await getSMSAutomations()

      setAutomations(data || [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    loadAutomations()
  }, [])


  // ==========================================================
  // UPDATE FORM
  // ==========================================================

  function updateField(field, value) {
    setForm(prev => ({
      ...prev,
      [field]: value,
    }))
  }


  // ==========================================================
  // GENERATE SMS WITH AI
  // ==========================================================

  async function handleGenerate() {

    try {
      setGenerating(true)
      setError('')
      setMessage('')

      const result = await generateSMSMessage({
        brandName: 'Brand-E',

        customerName: null,

        productName: null,

        customerIntent: null,

        customerQuestion: null,

        purchaseStatus: null,

        instagramContext: null,

        trigger: form.trigger,

        instruction: form.instruction,
      })

      if (!result?.message) {
        throw new Error(
          'AI did not return an SMS message.'
        )
      }

      updateField(
        'message_body',
        result.message
      )

      setMessage(
        'SMS generated successfully.'
      )

    } catch (err) {
      console.error(
        'SMS generation error:',
        err
      )

      setError(
        err.message ||
        'Failed to generate SMS.'
      )

    } finally {
      setGenerating(false)
    }
  }


  // ==========================================================
  // CREATE AUTOMATION
  // ==========================================================

  async function handleCreate(e) {

    e.preventDefault()

    try {

      setSaving(true)
      setError('')
      setMessage('')

      if (!form.message_body.trim()) {
        throw new Error(
          'Generate or enter an SMS message first.'
        )
      }

      await createSMSAutomation({
        ...form,
        message_body: form.message_body.trim(),
        status: 'paused',
      })

      setMessage(
        'SMS automation created successfully.'
      )

      setForm({
        name: '',
        trigger: 'product_question',
        delay_hours: 24,
        audience: 'instagram_engaged_sms_opted_in',
        instruction: '',
        message_body: '',
      })

      await loadAutomations()

    } catch (err) {

      setError(err.message)

    } finally {

      setSaving(false)

    }
  }


  // ==========================================================
  // ACTIVATE / PAUSE
  // ==========================================================

  async function handleToggle(item) {

    try {

      setError('')
      setMessage('')

      if (item.status === 'active') {

        await pauseSMSAutomation(item.id)

        setMessage(
          'SMS automation paused.'
        )

      } else {

        await activateSMSAutomation(item.id)

        setMessage(
          'SMS automation activated.'
        )
      }

      await loadAutomations()

    } catch (err) {

      setError(err.message)

    }
  }


  // ==========================================================
  // DELETE
  // ==========================================================

  async function handleDelete(id) {

    if (!window.confirm(
      'Delete this SMS automation?'
    )) {
      return
    }

    try {

      setError('')
      setMessage('')

      await deleteSMSAutomation(id)

      setMessage(
        'SMS automation deleted.'
      )

      await loadAutomations()

    } catch (err) {

      setError(err.message)

    }
  }


  // ==========================================================
  // SEND TEST SMS
  // ==========================================================

  async function handleTest() {

    const phone = testPhone.trim()
    const sms = form.message_body.trim()

    // Check phone
    if (!phone) {

      setError(
        'Enter a test phone number.'
      )

      return
    }

    // Check message
    if (!sms) {

      setError(
        'Generate or enter an SMS message first.'
      )

      return
    }

    try {

      setSending(true)
      setError('')
      setMessage('')

      console.log(
        'Sending test SMS:',
        {
          phone_number: phone,
          message: sms,
        }
      )

      await sendTestSMS(
        phone,
        sms
      )

      setMessage(
        'Test SMS sent successfully.'
      )

    } catch (err) {

      console.error(
        'Test SMS error:',
        err
      )

      setError(
        err.message ||
        'Failed to send test SMS.'
      )

    } finally {

      setSending(false)

    }
  }


  return (
    <div className="p-6 space-y-8">

      {/* ====================================================
          HEADER
      ==================================================== */}

      <div>

        <h1 className="text-3xl font-bold">
          SMS Customer Follow-up
        </h1>

        <p className="mt-2 text-gray-500">
          Turn meaningful Instagram conversations
          into helpful customer follow-ups.
        </p>

      </div>


      {/* ====================================================
          ERROR
      ==================================================== */}

      {error && (

        <div className="rounded-lg bg-red-50 p-4 text-red-700">

          {error}

        </div>

      )}


      {/* ====================================================
          SUCCESS
      ==================================================== */}

      {message && (

        <div className="rounded-lg bg-green-50 p-4 text-green-700">

          {message}

        </div>

      )}


      {/* ====================================================
          HOW IT WORKS
      ==================================================== */}

      <div className="rounded-2xl border bg-blue-50 p-5">

        <h3 className="font-semibold">
          How SMS automation works
        </h3>

        <p className="mt-2 text-sm text-gray-600">

          Brand-E uses relevant Instagram engagement
          and customer journey information to prepare
          helpful SMS follow-ups for customers who have
          opted in to SMS communication.

        </p>

      </div>


      {/* ====================================================
          CREATE AUTOMATION
      ==================================================== */}

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border bg-white p-6 space-y-5"
      >

        <h2 className="text-xl font-semibold">
          Create SMS Automation
        </h2>


        {/* AUTOMATION NAME */}

        <div>

          <label className="mb-2 block text-sm font-medium">
            Automation name
          </label>

          <input
            className="w-full rounded-lg border p-3"
            placeholder="Example: Product Question Follow-up"
            value={form.name}
            onChange={e =>
              updateField(
                'name',
                e.target.value
              )
            }
            required
          />

        </div>


        {/* TRIGGER */}

        <div>

          <label className="mb-2 block text-sm font-medium">
            Trigger
          </label>

          <select
            className="w-full rounded-lg border p-3"
            value={form.trigger}
            onChange={e =>
              updateField(
                'trigger',
                e.target.value
              )
            }
          >

            {triggers.map(trigger => (

              <option
                key={trigger.value}
                value={trigger.value}
              >
                {trigger.label}
              </option>

            ))}

          </select>

        </div>


        {/* DELAY */}

        <div>

          <label className="mb-2 block text-sm font-medium">
            Delay (hours)
          </label>

          <input
            type="number"
            min="0"
            max="720"
            className="w-full rounded-lg border p-3"
            value={form.delay_hours}
            onChange={e =>
              updateField(
                'delay_hours',
                Number(e.target.value)
              )
            }
          />

        </div>


        {/* AI INSTRUCTION */}

        <div>

          <label className="mb-2 block text-sm font-medium">
            AI instruction
          </label>

          <textarea
            rows={4}
            className="w-full rounded-lg border p-3"
            placeholder="Example: Follow up politely and help the customer with their product question."
            value={form.instruction}
            onChange={e =>
              updateField(
                'instruction',
                e.target.value
              )
            }
          />

        </div>


        {/* SMS MESSAGE */}

        <div>

          <div className="mb-2 flex items-center justify-between">

            <label className="block text-sm font-medium">
              SMS message
            </label>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >

              {generating
                ? 'Generating...'
                : 'Generate SMS'}

            </button>

          </div>


          <textarea
            rows={5}
            maxLength={320}
            className="w-full rounded-lg border p-3"
            placeholder="Click Generate SMS or type your SMS manually..."
            value={form.message_body}
            onChange={e =>
              updateField(
                'message_body',
                e.target.value
              )
            }
          />


          <p className="mt-1 text-right text-xs text-gray-500">

            {form.message_body.length}/320

          </p>

        </div>


        {/* CREATE */}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-black px-5 py-3 text-white disabled:opacity-50"
        >

          {saving
            ? 'Creating...'
            : 'Create Automation'}

        </button>

      </form>


      {/* ====================================================
          TEST SMS
      ==================================================== */}

      <div className="rounded-2xl border bg-white p-6">

        <h2 className="mb-2 text-xl font-semibold">
          Test SMS
        </h2>

        <p className="mb-5 text-sm text-gray-500">
          Generate or enter an SMS above, then send it
          to your test phone number.
        </p>


        <div className="flex gap-3">

          <input
            className="flex-1 rounded-lg border p-3"
            placeholder="+919876543210"
            value={testPhone}
            onChange={e =>
              setTestPhone(
                e.target.value
              )
            }
          />


          <button
            type="button"
            onClick={handleTest}
            disabled={sending}
            className="rounded-lg border px-5 py-3 disabled:opacity-50"
          >

            {sending
              ? 'Sending...'
              : 'Send Test'}

          </button>

        </div>

      </div>


      {/* ====================================================
          AUTOMATIONS
      ==================================================== */}

      <div className="rounded-2xl border bg-white p-6">

        <h2 className="mb-5 text-xl font-semibold">
          SMS Automations
        </h2>


        {loading ? (

          <p>
            Loading...
          </p>

        ) : automations.length === 0 ? (

          <p className="text-gray-500">
            No SMS automations yet.
          </p>

        ) : (

          <div className="space-y-3">

            {automations.map(item => (

              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border p-4"
              >

                <div>

                  <p className="font-semibold">
                    {item.name}
                  </p>

                  <p className="text-sm text-gray-500">

                    {item.trigger}

                    {' · '}

                    {item.delay_hours}h delay

                  </p>

                </div>


                <div className="flex gap-2">

                  <button
                    type="button"
                    onClick={() =>
                      handleToggle(item)
                    }
                    className="rounded-lg border px-3 py-2"
                  >

                    {item.status === 'active'
                      ? 'Pause'
                      : 'Activate'}

                  </button>


                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(item.id)
                    }
                    className="rounded-lg border px-3 py-2 text-red-600"
                  >

                    Delete

                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  )
}