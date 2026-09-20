
import { supabase } from './supabaseClient'


/*
|--------------------------------------------------------------------------
| Authentication
|--------------------------------------------------------------------------
*/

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


/*
|--------------------------------------------------------------------------
| Backend Request Helper
|--------------------------------------------------------------------------
*/

async function backendRequest(path, options = {}) {
  const backendUrl =
    import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

  if (!backendUrl) {
    throw new Error(
      'VITE_BACKEND_DEV is not configured.'
    )
  }

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession()

  if (error) {
    throw error
  }

  if (!session?.access_token) {
    throw new Error(
      'Authentication session expired. Please log in again.'
    )
  }

  const response = await fetch(
    `${backendUrl}${path}`,
    {
      ...options,

      headers: {
        'Content-Type': 'application/json',

        Authorization:
          `Bearer ${session.access_token}`,

        ...(options.headers || {}),
      },
    }
  )

  const data =
    await response
      .json()
      .catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.detail ||
      data?.message ||
      'Backend request failed.'
    )
  }

  return data
}


/*
|--------------------------------------------------------------------------
| GET ALL EMAIL MARKETING CAMPAIGNS
|--------------------------------------------------------------------------
*/

export async function getEmailAutomations() {
  const user = await getCurrentUser()

  const {
    data,
    error,
  } = await supabase
    .from('email_automations')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', {
      ascending: false,
    })

  if (error) {
    throw error
  }

  return data || []
}


/*
|--------------------------------------------------------------------------
| GET SINGLE EMAIL CAMPAIGN
|--------------------------------------------------------------------------
*/

export async function getEmailAutomation(
  automationId
) {
  const user = await getCurrentUser()

  const {
    data,
    error,
  } = await supabase
    .from('email_automations')
    .select('*')
    .eq('id', automationId)
    .eq('user_id', user.id)
    .single()

  if (error) {
    throw error
  }

  return data
}


/*
|--------------------------------------------------------------------------
| CREATE EMAIL MARKETING CAMPAIGN
|--------------------------------------------------------------------------
*/

export async function createEmailAutomation(
  automation
) {
  const user = await getCurrentUser()

  const payload = {
    ...automation,
    user_id: user.id,
  }

  const {
    data,
    error,
  } = await supabase
    .from('email_automations')
    .insert(payload)
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}


/*
|--------------------------------------------------------------------------
| UPDATE EMAIL MARKETING CAMPAIGN
|--------------------------------------------------------------------------
*/

export async function updateEmailAutomation(
  automationId,
  updates
) {
  const user = await getCurrentUser()

  const {
    data,
    error,
  } = await supabase
    .from('email_automations')
    .update(updates)
    .eq('id', automationId)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}


/*
|--------------------------------------------------------------------------
| DELETE EMAIL MARKETING CAMPAIGN
|--------------------------------------------------------------------------
*/

export async function deleteEmailAutomation(
  automationId
) {
  const user = await getCurrentUser()

  const {
    error,
  } = await supabase
    .from('email_automations')
    .delete()
    .eq('id', automationId)
    .eq('user_id', user.id)

  if (error) {
    throw error
  }

  return {
    success: true,
  }
}


/*
|--------------------------------------------------------------------------
| ACTIVATE CAMPAIGN
|--------------------------------------------------------------------------
*/

export async function activateEmailAutomation(
  automationId
) {
  return backendRequest(
    `/email-automations/${automationId}/activate`,
    {
      method: 'POST',

      body: JSON.stringify({
        schedule_at: null,
      }),
    }
  )
}


/*
|--------------------------------------------------------------------------
| PAUSE CAMPAIGN
|--------------------------------------------------------------------------
*/

export async function pauseEmailAutomation(
  automationId
) {
  return updateEmailAutomation(
    automationId,
    {
      status: 'paused',
    }
  )
}


/*
|--------------------------------------------------------------------------
| SCHEDULE CAMPAIGN
|--------------------------------------------------------------------------
*/

export async function scheduleEmailAutomation(
  automationId,
  scheduleAt
) {
  return updateEmailAutomation(
    automationId,
    {
      schedule_at: scheduleAt,
      status: 'scheduled',
    }
  )
}


/*
|--------------------------------------------------------------------------
| SAVE EMAIL DRAFT
|--------------------------------------------------------------------------
*/

export async function saveEmailDraft(
  automation
) {
  const user = await getCurrentUser()

  const payload = {
    ...automation,
    user_id: user.id,
    status: 'draft',
  }

  const {
    data,
    error,
  } = await supabase
    .from('email_automations')
    .insert(payload)
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}


/*
|--------------------------------------------------------------------------
| AI EMAIL GENERATION
|--------------------------------------------------------------------------
*/

export async function generateEmailContent(
  {
    campaignType,
    audience,
    productIds,
    productName,
    productDescription,
    offer,
    instruction,
  }
) {
  return backendRequest(
    '/email-automations/generate',
    {
      method: 'POST',

      body: JSON.stringify({
        campaign_type:
          campaignType || 'auto',

        audience,

        product_ids:
          productIds?.length
            ? productIds
            : null,

        product_name:
          productName || null,

        product_description:
          productDescription || null,

        offer:
          offer || null,

        instruction:
          instruction || null,
      }),
    }
  )
}


/*
|--------------------------------------------------------------------------
| SEND CAMPAIGN TO DATABASE CUSTOMERS
|--------------------------------------------------------------------------
|
| Sends the campaign to all leads belonging to the
| authenticated brand who:
|
| - have an email address
| - have email_opt_in = true
|
|--------------------------------------------------------------------------
*/

export async function sendEmailCampaign(
  {
    subject,
    content,
    automationId,
  }
) {
  if (!subject?.trim()) {
    throw new Error(
      'Email subject is required.'
    )
  }

  if (!content?.trim()) {
    throw new Error(
      'Email content is required.'
    )
  }

  return backendRequest(
    '/email-automations/send-campaign',
    {
      method: 'POST',

      body: JSON.stringify({
        subject,
        content,
        automation_id:
          automationId || null,
      }),
    }
  )
}


/*
|--------------------------------------------------------------------------
| GET CAMPAIGN RECIPIENTS
|--------------------------------------------------------------------------
*/

export async function getEmailRecipients() {
  return backendRequest(
    '/email-automations/recipients',
    {
      method: 'GET',
    }
  )
}


/*
|--------------------------------------------------------------------------
| GET CAMPAIGN STATISTICS
|--------------------------------------------------------------------------
*/

export async function getEmailAutomationStats(
  automationId
) {
  return backendRequest(
    `/email-automations/${automationId}/stats`,
    {
      method: 'GET',
    }
  )
}


/*
|--------------------------------------------------------------------------
| GET AVAILABLE AUDIENCES
|--------------------------------------------------------------------------
*/

export function getEmailAudienceOptions() {
  return [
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
}


/*
|--------------------------------------------------------------------------
| GET CAMPAIGN TYPES
|--------------------------------------------------------------------------
*/

export function getEmailCampaignTypes() {
  return [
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
}


/*
|--------------------------------------------------------------------------
| PLAIN TEXT -> EMAIL HTML
|--------------------------------------------------------------------------
|
| Converts the editable plain text back into simple email HTML
| (paragraphs + line breaks), escaping any HTML characters so
| user edits can never inject markup.
|
|--------------------------------------------------------------------------
*/

export function plainTextToHtml(text) {
  const escaped = String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  return escaped
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) =>
      `<p>${block.replace(/\n/g, '<br>')}</p>`
    )
    .join('')
}
