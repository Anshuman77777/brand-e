// Leads service — removed static/mock data
// The app now sources real insight data from the Lead Insight panel and
// Supabase-backed services. These helper functions provide a minimal
// runtime-safe implementation that calls a backend if VITE_BACKEND_DEV is
// configured, otherwise returns empty datasets so the UI renders without
// placeholder/mock content.

const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '') || null

async function safeFetchJson(url, opts) {
  try {
    if (!backendUrl) return { ok: false }
    const resp = await fetch(url, opts)
    if (!resp.ok) return { ok: false }
    const json = await resp.json()
    return { ok: true, json }
  } catch (err) {
    return { ok: false }
  }
}

export async function getLeads() {
  // Try backend endpoint if configured; otherwise return empty list
  if (!backendUrl) return { data: [], error: null }

  const url = `${backendUrl}/leads`
  const { ok, json } = await safeFetchJson(url)
  return { data: ok ? json : [], error: null }
}

export async function getLead(leadId) {
  if (!leadId) return { data: null, error: new Error('Missing lead id') }
  if (!backendUrl) return { data: null, error: null }

  const url = `${backendUrl}/leads/${encodeURIComponent(leadId)}`
  const { ok, json } = await safeFetchJson(url)
  return { data: ok ? json : null, error: null }
}

export async function getLeadInteractions(leadId) {
  if (!leadId) return { data: [], error: new Error('Missing lead id') }
  if (!backendUrl) return { data: [], error: null }

  const url = `${backendUrl}/leads/${encodeURIComponent(leadId)}/interactions`
  const { ok, json } = await safeFetchJson(url)
  return { data: ok ? json : [], error: null }
}

export async function getBrandHealth() {
  // Try backend endpoint for brand health snapshots; return empty if not available
  if (!backendUrl) return { data: [], error: null }

  const url = `${backendUrl}/brand-health`
  const { ok, json } = await safeFetchJson(url)
  return { data: ok ? json : [], error: null }
}
