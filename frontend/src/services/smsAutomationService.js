
import { supabase } from './supabaseClient'


// ============================================================
// AUTHENTICATED BACKEND REQUEST
// ============================================================

async function backendRequest(path, options = {}) {
  const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

  if (!backendUrl) {
    throw new Error('VITE_BACKEND_DEV is not configured.')
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession()

  if (sessionError) {
    throw sessionError
  }

  if (!session?.access_token) {
    throw new Error(
      'Authentication session expired. Please log in again.'
    )
  }

  const response = await fetch(`${backendUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      ...(options.headers || {}),
    },
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.detail ||
        data?.message ||
        'SMS automation request failed.'
    )
  }

  return data
}


// ============================================================
// GET CURRENT USER
// ============================================================

async function getCurrentUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) {
    throw error
  }

  if (!user) {
    throw new Error('You are not authenticated.')
  }

  return user
}


// ============================================================
// GET ALL SMS AUTOMATIONS
// ============================================================

export async function getSMSAutomations() {
  return backendRequest('/sms-automations')
}


// ============================================================
// GET ONE SMS AUTOMATION
// ============================================================

export async function getSMSAutomation(automationId) {
  if (!automationId) {
    throw new Error('SMS automation ID is required.')
  }

  return backendRequest(
    `/sms-automations/${automationId}`
  )
}


// ============================================================
// CREATE SMS AUTOMATION
// ============================================================

export async function createSMSAutomation(automation) {
  if (!automation) {
    throw new Error('SMS automation data is required.')
  }

  return backendRequest('/sms-automations', {
    method: 'POST',
    body: JSON.stringify(automation),
  })
}


// ============================================================
// UPDATE SMS AUTOMATION
// ============================================================

export async function updateSMSAutomation(
  automationId,
  updates
) {
  if (!automationId) {
    throw new Error('SMS automation ID is required.')
  }

  return backendRequest(
    `/sms-automations/${automationId}`,
    {
      method: 'PUT',
      body: JSON.stringify(updates),
    }
  )
}


// ============================================================
// DELETE SMS AUTOMATION
// ============================================================

export async function deleteSMSAutomation(
  automationId
) {
  if (!automationId) {
    throw new Error('SMS automation ID is required.')
  }

  return backendRequest(
    `/sms-automations/${automationId}`,
    {
      method: 'DELETE',
    }
  )
}


// ============================================================
// ACTIVATE SMS AUTOMATION
// ============================================================

export async function activateSMSAutomation(
  automationId
) {
  if (!automationId) {
    throw new Error('SMS automation ID is required.')
  }

  return backendRequest(
    `/sms-automations/${automationId}/activate`,
    {
      method: 'POST',
    }
  )
}


// ============================================================
// PAUSE SMS AUTOMATION
// ============================================================

export async function pauseSMSAutomation(
  automationId
) {
  if (!automationId) {
    throw new Error('SMS automation ID is required.')
  }

  return backendRequest(
    `/sms-automations/${automationId}/pause`,
    {
      method: 'POST',
    }
  )
}


// ============================================================
// GENERATE SMS WITH AI
// ============================================================

export async function generateSMSMessage({
  brandName,
  customerName,
  productName,
  customerIntent,
  customerQuestion,
  purchaseStatus,
  instagramContext,
  trigger,
  instruction,
}) {
  if (!brandName) {
    throw new Error('Brand name is required.')
  }

  if (!trigger) {
    throw new Error('SMS trigger is required.')
  }

  return backendRequest('/sms-automations/generate', {
    method: 'POST',
    body: JSON.stringify({
      brand_name: brandName,
      customer_name: customerName || null,
      product_name: productName || null,
      customer_intent: customerIntent || null,
      customer_question: customerQuestion || null,
      purchase_status: purchaseStatus || null,
      instagram_context: instagramContext || null,
      trigger,
      instruction: instruction || null,
    }),
  })
}


// ============================================================
// SEND TEST SMS
// ============================================================

export async function sendTestSMS(
  phoneNumber,
  message
) {
  if (!phoneNumber) {
    throw new Error('Test phone number is required.')
  }

  if (!message) {
    throw new Error('SMS message is required.')
  }

  return backendRequest('/sms-automations/test', {
    method: 'POST',
    body: JSON.stringify({
      phone_number: phoneNumber,
      message,
    }),
  })
}


// ============================================================
// HELPER: VALIDATE PHONE NUMBER
// ============================================================

export function validatePhoneNumber(phoneNumber) {
  if (!phoneNumber) {
    return false
  }

  // Allows:
  // +919876543210
  // +14155552671
  // 919876543210
  // 9876543210

  const cleaned = phoneNumber.replace(/[\s\-().]/g, '')

  return /^\+?\d{10,15}$/.test(cleaned)
}


// ============================================================
// SMS TRIGGER OPTIONS
// ============================================================

export function getSMSTriggerOptions() {
  return [
    {
      value: 'product_question',
      label: 'Product Question',
      description:
        'Customer asked about a product on Instagram.',
    },

    {
      value: 'purchase_not_completed',
      label: 'Purchase Not Completed',
      description:
        'Customer showed buying intent but did not complete the purchase.',
    },

    {
      value: 'customer_needs_followup',
      label: 'Customer Needs Follow-up',
      description:
        'Customer conversation indicates that a helpful follow-up is appropriate.',
    },

    {
      value: 'engaged_but_inactive',
      label: 'Engaged but Inactive',
      description:
        'Customer engaged with the brand but has become inactive.',
    },

    {
      value: 'query_resolution',
      label: 'Query Resolution',
      description:
        'Follow up after resolving a customer question.',
    },
  ]
}


// ============================================================
// SMS AUDIENCE OPTIONS
// ============================================================

export function getSMSAudienceOptions() {
  return [
    {
      value: 'instagram_engaged_sms_opted_in',
      label: 'Instagram Engaged + SMS Opted In',
      description:
        'Customers who engaged on Instagram and explicitly opted in to SMS.',
    },
  ]
}


// ============================================================
// SMS STATUS OPTIONS
// ============================================================

export function getSMSStatusOptions() {
  return [
    {
      value: 'active',
      label: 'Active',
    },
    {
      value: 'paused',
      label: 'Paused',
    },
  ]
}


// ============================================================
// DEFAULT SMS AUTOMATION
// ============================================================

export function getDefaultSMSAutomation() {
  return {
    name: '',
    trigger: 'product_question',
    delay_hours: 0,
    audience: 'instagram_engaged_sms_opted_in',
    instruction: '',
    message_body: '',
    status: 'paused',
  }
}


// ============================================================
// GET CURRENT USER
// ============================================================

export async function getSMSAutomationUser() {
  return getCurrentUser()
}
