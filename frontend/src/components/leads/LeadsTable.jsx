export default function LeadsTable({ leads, selectedLeadId, onSelectLead }) {
  return (
    <div className="overflow-hidden glass-panel rounded-[24px]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead>
            <tr className="border-b border-white/50 bg-white/40 backdrop-blur-md">
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Customer
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Source
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Interest
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Score
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Status
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Last Message
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {leads.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white/50 text-slate-500 backdrop-blur-md">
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

                  <p className="mt-3 text-sm font-medium text-slate-700">
                    No leads yet
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Leads from your inbound conversations will appear here.
                  </p>
                </td>
              </tr>
            )}

            {leads.map((lead) => {
              const isSelected = selectedLeadId === lead.id

              const status = lead.status?.toLowerCase()

              const statusStyle =
                status === 'converted' || status === 'won'
                  ? 'bg-emerald-50 text-emerald-600'
                  : status === 'qualified'
                    ? 'bg-violet-50 text-violet-600'
                    : status === 'contacted'
                      ? 'bg-blue-50 text-blue-600'
                      : status === 'lost'
                        ? 'bg-red-50/70 text-red-600 backdrop-blur-md'
                        : 'bg-white/50 text-slate-600 backdrop-blur-md'

              return (
                <tr
                  key={lead.id}
                  onClick={() => onSelectLead?.(lead)}
                  className={`cursor-pointer transition ${
                    isSelected
                      ? 'bg-violet-50/60'
                      : 'hover:bg-white/55'
                  }`}
                >
                  {/* Customer */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-sm font-semibold text-violet-600">
                        {(lead.platform_username ||
                          lead.platform_user_id ||
                          'L'
                        )
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">
                          {lead.platform_username ||
                            lead.platform_user_id ||
                            'Unknown customer'}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">
                          Lead
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Source */}
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-white/55 px-3 py-1.5 text-xs font-medium capitalize text-slate-600 backdrop-blur-md">
                      {lead.source || 'Unknown'}
                    </span>
                  </td>

                  {/* Interest */}
                  <td className="px-5 py-4">
                    <span className="text-sm font-medium capitalize text-slate-700">
                      {lead.interest_level || 'Unknown'}
                    </span>
                  </td>

                  {/* Score */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {lead.interest_score ?? 0}
                      </span>

                      <div className="h-1.5 w-12 overflow-hidden rounded-full bg-white/55 backdrop-blur-md">
                        <div
                          className="h-full rounded-full bg-violet-500"
                          style={{
                            width: `${Math.min(
                              Math.max(Number(lead.interest_score) || 0, 0),
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize ${statusStyle}`}
                    >
                      {lead.status || 'New'}
                    </span>
                  </td>

                  {/* Message */}
                  <td className="max-w-xs px-5 py-4">
                    <p
                      className="truncate text-sm text-slate-500"
                      title={lead.message_text || ''}
                    >
                      {lead.message_text || 'No message available'}
                    </p>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}