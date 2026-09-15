import LeadInsightPanel from '../components/leads/LeadInsightPanel'

export default function LeadsPage() {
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
      {/* Lead Insight Panel — powered by instagram_analytics + instagram_users */}
      <LeadInsightPanel />

    </div>
  )
}