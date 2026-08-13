export default function LeadsTable({ leads, selectedLeadId, onSelectLead }) {
  return (
    <div className="card bg-base-100 shadow-md">
      <div className="card-body p-0 sm:p-4">
        <div className="overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Source</th>
                <th>Interest</th>
                <th>Score</th>
                <th>Status</th>
                <th>Last Message</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 opacity-60">
                    No leads yet.
                  </td>
                </tr>
              )}
              {leads.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => onSelectLead?.(lead)}
                  className={`cursor-pointer hover ${
                    selectedLeadId === lead.id ? 'bg-base-200' : ''
                  }`}
                >
                  <td>{lead.platform_username || lead.platform_user_id}</td>
                  <td>{lead.source}</td>
                  <td>{lead.interest_level}</td>
                  <td>{lead.interest_score}</td>
                  <td>{lead.status}</td>
                  <td className="max-w-xs truncate">{lead.message_text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
