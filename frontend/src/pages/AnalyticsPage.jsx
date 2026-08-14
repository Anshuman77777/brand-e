export default function AnalyticsPage() {
  return (
    <div className="space-y-6">

      {/* Page Intro */}
      <div>
        <p className="text-sm font-medium text-violet-600">
          Performance overview
        </p>

        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Analytics
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Monitor your brand performance and understand how your
          audience is engaging with your content.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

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
                <path d="M4 19V5" />
                <path d="M4 19h16" />
                <path d="M7 16v-5M12 16V8M17 16V5" />
              </svg>
            </div>

            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
              +12.5%
            </span>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Engagement
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            24.8K
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Audience
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            18.6K
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 20V10" />
              <path d="M18 20V4" />
              <path d="M6 20v-6" />
            </svg>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Content Published
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            128
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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

          <p className="mt-5 text-sm text-slate-500">
            Conversion Rate
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            8.4%
          </h3>
        </div>
      </div>

      {/* Chart Placeholder */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <h3 className="font-semibold text-slate-900">
              Performance Overview
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Track engagement and audience activity over time.
            </p>
          </div>

          <select className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100">
            <option>Last 30 days</option>
            <option>Last 7 days</option>
            <option>Last 90 days</option>
          </select>
        </div>

        {/* Simple visual chart */}
        <div className="p-6 sm:p-7">

          <div className="flex h-64 items-end gap-2 sm:gap-4">

            {[35, 48, 42, 62, 55, 72, 68, 82, 74, 91, 84, 96].map(
              (height, index) => (
                <div
                  key={index}
                  className="group flex h-full flex-1 items-end"
                >
                  <div
                    className="w-full rounded-t-lg bg-violet-100 transition-all duration-300 group-hover:bg-violet-500"
                    style={{ height: `${height}%` }}
                  />
                </div>
              )
            )}

          </div>

          <div className="mt-3 flex justify-between text-xs text-slate-400">
            <span>1 Jun</span>
            <span>5 Jun</span>
            <span>10 Jun</span>
            <span>15 Jun</span>
            <span>20 Jun</span>
            <span>25 Jun</span>
            <span>30 Jun</span>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="grid gap-4 md:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              ✦
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Performance Insight
              </h3>

              <p className="text-xs text-slate-500">
                Based on recent activity
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-600">
            Your engagement is showing positive momentum. Keep
            publishing consistently and monitor which content
            generates the strongest response.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M3 12h18" />
                <path d="M12 3v18" />
              </svg>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Analytics Ready
              </h3>

              <p className="text-xs text-slate-500">
                Connect your data sources
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-600">
            This dashboard is ready to connect with your real
            analytics data, social platforms, and campaign metrics.
          </p>
        </div>

      </div>
    </div>
  )
}