import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  getBrandHealth,
  getLeadInteractions,
  getLeads,
} from '../services/leadsService'
import BrandHealthCard from '../components/BrandHealthCard'
import LeadsTable from '../components/LeadsTable'
import LeadDetail from '../components/LeadDetail'

export default function LeadsPage() {
  const { session } = useAuth()
  const userId = session?.user?.id

  const [leads, setLeads] = useState([])
  const [snapshot, setSnapshot] = useState(null)
  const [selectedLead, setSelectedLead] = useState(null)
  const [interactions, setInteractions] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return

    let active = true

    const load = async () => {
      setLoading(true)
      setError('')

      const [leadsResult, healthResult] = await Promise.all([
        getLeads(),
        getBrandHealth(),
      ])

      if (!active) return

      if (leadsResult.error) {
        setError(leadsResult.error.message)
      } else {
        setLeads(leadsResult.data || [])
      }

      if (healthResult.error) {
        setError(healthResult.error.message)
      } else {
        setSnapshot(healthResult.data?.[0] || null)
      }

      setLoading(false)
    }

    load()

    return () => {
      active = false
    }
  }, [userId])

  useEffect(() => {
    if (!selectedLead || !userId) return

    let active = true

    getLeadInteractions(selectedLead.id).then(
      ({ data, error: fetchError }) => {
        if (!active) return

        if (fetchError) {
          setError(fetchError.message)
        } else {
          setInteractions(data || [])
        }
      }
    )

    return () => {
      active = false
    }
  }, [selectedLead, userId])

  const handleSelectLead = (lead) => {
    setSelectedLead(lead)
    setInteractions([])
    setError('')
  }

  const totalLeads = leads.length

  const qualifiedLeads = leads.filter(
    (lead) =>
      lead.status?.toLowerCase() === 'qualified'
  ).length

  const newLeads = leads.filter(
    (lead) =>
      lead.status?.toLowerCase() === 'new'
  ).length

  const convertedLeads = leads.filter(
    (lead) =>
      ['converted', 'won'].includes(
        lead.status?.toLowerCase()
      )
  ).length

  return (
    <div className="space-y-6">

      {/* Page Intro */}
      <div>
        <p className="text-sm font-medium text-violet-600">
          Lead management
        </p>

        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Leads
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Manage inbound leads, monitor conversations, and understand
          how your audience is moving through the sales journey.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {/* Total Leads */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="9" cy="7" r="4" />
                <path d="M3 21v-2a6 6 0 0 1 12 0v2" />
                <path d="M16 3.5a4 4 0 0 1 0 7.75" />
                <path d="M21 21v-2a6 6 0 0 0-4-5.65" />
              </svg>
            </div>

            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600">
              All
            </span>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Total Leads
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? '—' : totalLeads}
          </h3>
        </div>

        {/* New Leads */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-1a7 7 0 0 1 14 0v1" />
                <path d="M19 8v6" />
                <path d="M16 11h6" />
              </svg>
            </div>

            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
              New
            </span>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            New Leads
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? '—' : newLeads}
          </h3>
        </div>

        {/* Qualified */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 2l2.9 5.9L21 9l-4.5 4.4L17.6 20 12 17l-5.6 3 1.1-6.6L3 9l6.1-1.1L12 2z" />
              </svg>
            </div>

            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-600">
              Qualified
            </span>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Qualified Leads
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? '—' : qualifiedLeads}
          </h3>
        </div>

        {/* Converted */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M3 12l4 4L21 4" />
              </svg>
            </div>

            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
              Converted
            </span>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Converted Leads
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? '—' : convertedLeads}
          </h3>
        </div>
      </div>

      {/* Brand Health */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5 sm:px-7">
          <h3 className="font-semibold text-slate-900">
            Brand Health
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Overview of your current brand activity and lead health.
          </p>
        </div>

        <div className="p-6 sm:p-7">
          <BrandHealthCard snapshot={snapshot} />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
          <p className="text-sm font-medium text-red-600">
            {error}
          </p>
        </div>
      )}

      {/* Leads Table */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <h3 className="font-semibold text-slate-900">
              Lead Activity
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Review inbound leads and select a lead to view its details.
            </p>
          </div>

          <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            {loading ? 'Loading...' : `${totalLeads} leads`}
          </span>
        </div>

        <div className="p-4 sm:p-6">
          {loading ? (
            <div className="space-y-3 py-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-12 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : leads.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M19 8v6" />
                  <path d="M22 11h-6" />
                </svg>
              </div>

              <h4 className="mt-4 font-semibold text-slate-900">
                No leads yet
              </h4>

              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Leads extracted from inbound DMs and comments will
                appear here automatically.
              </p>
            </div>
          ) : (
            <LeadsTable
              leads={leads}
              selectedLeadId={selectedLead?.id}
              onSelectLead={handleSelectLead}
            />
          )}
        </div>
      </div>

      {/* Selected Lead */}
      {selectedLead && (
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5 sm:px-7">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Lead Details
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Conversation history and interaction details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedLead(null)
                  setInteractions([])
                }}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-7">
            <LeadDetail
              lead={selectedLead}
              interactions={interactions}
            />
          </div>
        </div>
      )}

      {/* Bottom Insight */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            ✦
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Lead Insight
            </h3>

            <p className="text-xs text-slate-500">
              Based on your current lead activity
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-600">
          Keep monitoring incoming conversations and follow up with
          qualified leads consistently. Your lead activity can help
          identify which content and interactions are generating the
          strongest opportunities.
        </p>
      </div>

    </div>
  )
}