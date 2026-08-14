export default function LeadDetail({ lead, interactions }) {
  if (!lead) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21v-1a7 7 0 0 1 14 0v1" />
            </svg>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Lead Details
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Select a lead to see details and interactions.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const interests = Array.isArray(lead.extracted_interests)
    ? lead.extracted_interests
    : []

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'converted':
      case 'won':
        return 'bg-emerald-50 text-emerald-600'

      case 'qualified':
        return 'bg-violet-50 text-violet-600'

      case 'contacted':
        return 'bg-blue-50 text-blue-600'

      case 'lost':
        return 'bg-red-50 text-red-600'

      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  const getSentimentStyle = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive':
        return 'bg-emerald-50 text-emerald-600'

      case 'negative':
        return 'bg-red-50 text-red-600'

      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  return (
    <div className="space-y-5">

      {/* Lead Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-lg font-semibold text-violet-600">
              {(lead.platform_username ||
                lead.platform_user_id ||
                'L'
              )
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                {lead.platform_username || lead.platform_user_id}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Lead information and engagement details
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-violet-50 px-4 py-2 text-center">
            <p className="text-xs font-medium text-violet-600">
              Interest Score
            </p>

            <p className="mt-1 text-xl font-bold text-slate-900">
              {lead.interest_score ?? 0}
            </p>
          </div>
        </div>

        {/* Message */}
        {lead.message_text && (
          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Original Message
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-700">
              {lead.message_text}
            </p>
          </div>
        )}

        {/* Lead Metadata */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400">
              Sentiment
            </p>

            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${getSentimentStyle(
                lead.sentiment
              )}`}
            >
              {lead.sentiment || 'Unknown'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400">
              Interest Level
            </p>

            <p className="mt-2 text-sm font-semibold capitalize text-slate-900">
              {lead.interest_level || 'Unknown'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400">
              Status
            </p>

            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                lead.status
              )}`}
            >
              {lead.status || 'New'}
            </span>
          </div>

        </div>

        {/* Extracted Interests */}
        {interests.length > 0 && (
          <div className="mt-5">
            <p className="text-sm font-semibold text-slate-900">
              Extracted Interests
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {interests.map((interest, index) => (
                <span
                  key={`${interest}-${index}`}
                  className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-600"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Interactions */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">
                Interactions
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Conversation and engagement history for this lead.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              {interactions.length}{' '}
              {interactions.length === 1
                ? 'interaction'
                : 'interactions'}
            </span>
          </div>
        </div>

        <div className="p-6">

          {interactions.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 4 11.5a8.5 8.5 0 1 1 17 0z" />
                </svg>
              </div>

              <p className="mt-3 text-sm font-medium text-slate-700">
                No interactions recorded
              </p>

              <p className="mt-1 text-xs text-slate-400">
                New interactions will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {interactions.map((interaction) => (
                <div
                  key={interaction.id}
                  className="rounded-2xl border border-slate-200 p-5 transition hover:border-violet-200 hover:shadow-sm"
                >

                  {/* Interaction Header */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                    <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-600">
                      {interaction.source || 'Unknown source'}
                    </span>

                    <span className="text-xs text-slate-400">
                      {interaction.created_at
                        ? new Date(
                            interaction.created_at
                          ).toLocaleString()
                        : 'Unknown date'}
                    </span>

                  </div>

                  {/* Content */}
                  <p className="mt-4 text-sm leading-6 text-slate-700">
                    {interaction.content || 'No content available.'}
                  </p>

                  {/* Interaction Metadata */}
                  <div className="mt-4 flex flex-wrap gap-2">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getSentimentStyle(
                        interaction.sentiment
                      )}`}
                    >
                      Sentiment:{' '}
                      {interaction.sentiment || 'Unknown'}
                    </span>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      Interest Score:{' '}
                      {interaction.interest_score ?? 0}
                    </span>

                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}