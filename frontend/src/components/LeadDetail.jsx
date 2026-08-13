export default function LeadDetail({ lead, interactions }) {
  if (!lead) {
    return (
      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <p className="opacity-60">Select a lead to see details.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="card bg-base-100 shadow-md">
        <div className="card-body space-y-3">
          <div className="flex justify-between">
            <span className="font-semibold">{lead.platform_username || lead.platform_user_id}</span>
            <span>{lead.interest_score}</span>
          </div>
          <p className="text-sm opacity-70">{lead.message_text}</p>
          <div className="flex gap-2 flex-wrap text-xs">
            <span className="badge badge-outline">Sentiment: {lead.sentiment}</span>
            <span className="badge badge-outline">Interest: {lead.interest_level}</span>
            <span className="badge badge-outline">Status: {lead.status}</span>
          </div>
          {lead.extracted_interests.length > 0 && (
            <div className="flex gap-1 flex-wrap">
              {lead.extracted_interests.map((interest) => (
                <span key={interest} className="badge badge-primary">
                  {interest}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Interactions</h3>
        {interactions.length === 0 && <p className="text-sm opacity-60">No interactions recorded.</p>}
        <div className="space-y-3">
          {interactions.map((interaction) => (
            <div key={interaction.id} className="border rounded-lg p-4">
              <div className="flex justify-between text-xs opacity-70">
                <span>{interaction.source}</span>
                <span>{new Date(interaction.created_at).toLocaleString()}</span>
              </div>
              <p className="mt-1 text-sm">{interaction.content}</p>
              <p className="mt-1 text-xs opacity-70">
                Sentiment: {interaction.sentiment} &middot; Score: {interaction.interest_score}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
