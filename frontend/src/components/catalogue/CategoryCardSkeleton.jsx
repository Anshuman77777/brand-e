export default function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Category Header Skeleton */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="min-w-0 space-y-2">
          <div className="h-4 w-32 animate-pulse rounded-md bg-slate-200" />
          <div className="h-3 w-20 animate-pulse rounded-md bg-slate-100" />
        </div>

        <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
      </div>

      {/* Product Preview Skeleton (2x2 grid) */}
      <div className="p-5">
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="relative flex h-28 flex-col justify-end overflow-hidden rounded-xl border border-slate-100 bg-slate-100 p-2.5"
            >
              <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-100 to-slate-200/70" />
              <div className="relative z-10 space-y-1.5">
                <div className="h-3 w-3/4 animate-pulse rounded bg-slate-300/80" />
                <div className="h-2.5 w-1/3 animate-pulse rounded bg-slate-300/60" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Button Skeleton */}
      <div className="px-5 pb-5">
        <div className="h-9 w-full animate-pulse rounded-xl bg-slate-100" />
      </div>
    </div>
  )
}
