import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getBrandHealth, getLeadInteractions, getLeads } from '../services/leadsService'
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

  useEffect(() => {
    if (!userId) return
    let active = true

    const load = async () => {
      const [leadsResult, healthResult] = await Promise.all([getLeads(), getBrandHealth()])
      if (!active) return
      if (leadsResult.error) {
        setError(leadsResult.error.message)
      } else {
        setLeads(leadsResult.data || [])
      }
      if (!healthResult.error) {
        setSnapshot(healthResult.data?.[0] || null)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [userId])

  useEffect(() => {
    if (!selectedLead || !userId) return
    let active = true

    getLeadInteractions(selectedLead.id).then(({ data, error: fetchError }) => {
      if (!active) return
      if (fetchError) {
        setError(fetchError.message)
      } else {
        setInteractions(data || [])
      }
    })

    return () => {
      active = false
    }
  }, [selectedLead, userId])

  const handleSelectLead = (lead) => {
    setSelectedLead(lead)
    setInteractions([])
  }

  return (
    <div className="space-y-4">
      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title">Leads</h2>
          <p className="text-sm opacity-70">
            Leads are extracted automatically from inbound DMs and comments.
          </p>
        </div>
      </div>

      <BrandHealthCard snapshot={snapshot} />

      {error && <p className="text-error">{error}</p>}

      <LeadsTable leads={leads} selectedLeadId={selectedLead?.id} onSelectLead={handleSelectLead} />

      <LeadDetail lead={selectedLead} interactions={interactions} />
    </div>
  )
}
