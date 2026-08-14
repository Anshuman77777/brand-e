export default function StudioPage() {
  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <p className="text-sm font-medium text-violet-600">
          Creative workspace
        </p>

        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          AI Studio
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Create, manage, and organize your brand content from one
          creative workspace.
        </p>
      </div>

      {/* Main Studio Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="p-6 sm:p-8">

          {/* Icon */}
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
            <svg
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z" />
              <path d="M19 16l.6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6L19 16z" />
              <path d="M5 3v4M3 5h4" />
            </svg>
          </div>

          <h3 className="text-xl font-semibold text-slate-900">
            Your creative workspace
          </h3>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Manage creative assets and campaigns from this studio.
            AI-powered content creation tools can be added here as
            your workspace grows.
          </p>

          {/* Coming Soon */}
          <div className="mt-7 rounded-2xl border border-dashed border-violet-200 bg-violet-50/50 p-5">
            <div className="flex items-start gap-4">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M12 6v6l4 2" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800">
                  Creative tools coming soon
                </h4>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  This space is ready for content generation,
                  campaign creation, asset management, and other
                  AI-powered creative workflows.
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid gap-4 md:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="8" cy="9" r="1.5" />
              <path d="M21 15l-5-5L5 20" />
            </svg>
          </div>

          <h4 className="mt-4 font-semibold text-slate-900">
            Creative Assets
          </h4>

          <p className="mt-1 text-sm leading-5 text-slate-500">
            Organize and manage your brand visuals and creative assets.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M4 19V5" />
              <path d="M4 5c5-3 8 3 16 0v10c-8 3-11-3-16 0" />
            </svg>
          </div>

          <h4 className="mt-4 font-semibold text-slate-900">
            Campaigns
          </h4>

          <p className="mt-1 text-sm leading-5 text-slate-500">
            Plan and manage your upcoming brand campaigns.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z" />
              <path d="M5 17l.7 2.3L8 20l-2.3.7L5 23l-.7-2.3L2 20l2.3-.7L5 17z" />
            </svg>
          </div>

          <h4 className="mt-4 font-semibold text-slate-900">
            AI Creation
          </h4>

          <p className="mt-1 text-sm leading-5 text-slate-500">
            Build AI-powered content workflows for your brand.
          </p>
        </div>

      </div>
    </div>
  )
}
