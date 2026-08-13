const mockLeads = [
  {
    id: 'lead-1',
    user_id: 'mock-user',
    platform_user_id: '17841400000000001',
    platform_username: 'ava.codes',
    source: 'dm',
    message_text: 'Hi! I love your products, how much is shipping to NYC?',
    sentiment: 'positive',
    interest_level: 'high',
    interest_score: 92,
    extracted_interests: ['shipping', 'pricing'],
    status: 'new',
    raw: {},
    created_at: '2026-08-12T09:30:00Z',
    updated_at: '2026-08-12T09:30:00Z',
  },
  {
    id: 'lead-2',
    user_id: 'mock-user',
    platform_user_id: '17841400000000002',
    platform_username: 'maya.crafts',
    source: 'comment',
    message_text: 'Is the starter pack still available? Looks great!',
    sentiment: 'positive',
    interest_level: 'medium',
    interest_score: 64,
    extracted_interests: ['starter pack', 'availability'],
    status: 'new',
    raw: {},
    created_at: '2026-08-11T14:20:00Z',
    updated_at: '2026-08-11T14:20:00Z',
  },
  {
    id: 'lead-3',
    user_id: 'mock-user',
    platform_user_id: '17841400000000003',
    platform_username: 'noah.design',
    source: 'dm',
    message_text: 'Saw your ad, not for me. Thanks anyway.',
    sentiment: 'neutral',
    interest_level: 'none',
    interest_score: 20,
    extracted_interests: [],
    status: 'new',
    raw: {},
    created_at: '2026-08-10T18:05:00Z',
    updated_at: '2026-08-10T18:05:00Z',
  },
]

const mockInteractions = {
  'lead-1': [
    {
      id: 'int-1-1',
      lead_id: 'lead-1',
      platform_user_id: '17841400000000001',
      content: 'Do you ship internationally?',
      source: 'dm',
      sentiment: 'neutral',
      interest_score: 40,
      raw: {},
      created_at: '2026-08-12T08:45:00Z',
    },
    {
      id: 'int-1-2',
      lead_id: 'lead-1',
      platform_user_id: '17841400000000001',
      content: 'Hi! I love your products, how much is shipping to NYC?',
      source: 'dm',
      sentiment: 'positive',
      interest_score: 92,
      raw: {},
      created_at: '2026-08-12T09:30:00Z',
    },
  ],
  'lead-2': [
    {
      id: 'int-2-1',
      lead_id: 'lead-2',
      platform_user_id: '17841400000000002',
      content: 'Is the starter pack still available? Looks great!',
      source: 'comment',
      sentiment: 'positive',
      interest_score: 64,
      raw: {},
      created_at: '2026-08-11T14:20:00Z',
    },
  ],
}

const mockSnapshots = [
  {
    id: 'health-1',
    user_id: 'mock-user',
    brand_health_score: 83,
    total_interactions: 3,
    positive_count: 2,
    neutral_count: 1,
    negative_count: 0,
    window_start: '2026-08-06T00:00:00Z',
    window_end: '2026-08-13T00:00:00Z',
    created_at: '2026-08-13T00:00:00Z',
  },
]

function delay(milliseconds = 300) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export async function getLeads() {
  await delay()
  return { data: mockLeads, error: null }
}

export async function getLead(leadId) {
  await delay()
  return { data: mockLeads.find((lead) => lead.id === leadId) || null, error: null }
}

export async function getLeadInteractions(leadId) {
  await delay()
  return { data: mockInteractions[leadId] || [], error: null }
}

export async function getBrandHealth() {
  await delay()
  return { data: mockSnapshots, error: null }
}
