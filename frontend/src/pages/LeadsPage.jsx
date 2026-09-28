import LeadInsightPanel from '../components/leads/LeadInsightPanel'

export default function LeadsPage() {
  return (
    <div className="page-leads space-y-6">

      {/* Page Intro */}
      <header className="hero-glass px-6 py-6 sm:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-violet)]">Lead management</p>
        <h2 className="mt-1.5 text-[24px] font-bold leading-tight tracking-[-0.03em] text-slate-900 sm:text-[28px]">Leads</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Manage inbound leads, monitor conversations, and understand
          how your audience is moving through the sales journey.
        </p>
      </header>

      {/* Lead Insight Panel — powered by instagram_analytics + instagram_users */}
      <LeadInsightPanel />

    </div>
  )
}