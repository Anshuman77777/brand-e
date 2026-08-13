export default function BrandHealthCard({ snapshot }) {
  if (!snapshot) {
    return (
      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <p className="opacity-60">No brand health data yet.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card bg-base-100 shadow-md">
      <div className="card-body space-y-3">
        <div className="flex justify-between items-center">
          <span className="font-semibold">Brand Health</span>
          <span className="text-2xl font-semibold">{snapshot.brand_health_score}</span>
        </div>
        <p className="text-xs opacity-70">
          Last 7 days &middot; {snapshot.total_interactions} interactions
        </p>
        <div className="grid grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-lg bg-base-200 p-2">{snapshot.positive_count} positive</div>
          <div className="rounded-lg bg-base-200 p-2">{snapshot.neutral_count} neutral</div>
          <div className="rounded-lg bg-base-200 p-2">{snapshot.negative_count} negative</div>
        </div>
      </div>
    </div>
  )
}
