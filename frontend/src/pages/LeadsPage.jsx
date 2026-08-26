import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getLeadInteractions, getLeads } from '../services/leadsService'
import LeadDetail from '../components/LeadDetail'
import LeadInsightPanel from '../components/LeadInsightPanel'

export default function LeadsPage() {
  const { session } = useAuth()
  const userId = session?.user?.id

  const [leads, setLeads] = useState([])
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

      const leadsResult = await getLeads()

      if (!active) return

      if (leadsResult.error) {
        setError(leadsResult.error.message)
      } else {
        setLeads(leadsResult.data || [])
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



      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
          <p className="text-sm font-medium text-red-600">
            {error}
          </p>
        </div>
      )}


      {/* Selected Lead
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
      )} */}

      {/* Lead Insight Panel — powered by instagram_analytics + instagram_users */}
      <LeadInsightPanel />

    </div>
  )
}