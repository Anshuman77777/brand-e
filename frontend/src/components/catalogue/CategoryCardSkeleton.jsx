export default function CategoryCardSkeleton() {
  return (
    <div className="glass-surface-1 border-glass rounded-2xl overflow-hidden flex flex-col" aria-hidden="true">
      {/* Category Header Skeleton */}
      <div className="flex items-center justify-between border-b border-white/50 px-5 py-4">
        <div className="min-w-0 space-y-2">
          <div className="h-4 w-32 skeleton-shimmer rounded-md bg-white/55 backdrop-blur-md" />
          <div className="h-3 w-20 skeleton-shimmer rounded-md bg-white/55 backdrop-blur-md" />
        </div>

        <div className="h-6 w-16 skeleton-shimmer rounded-full bg-white/55 backdrop-blur-md" />
      </div>

      {/* Product Preview Skeleton (2x2 grid) */}
      <div className="p-5">
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="relative flex h-28 flex-col justify-end overflow-hidden rounded-xl border border-white/55 bg-white/40 backdrop-blur-md p-2.5"
            >
              <div className="absolute inset-0 skeleton-shimmer bg-gradient-to-br from-white/55 to-white/35" />
              <div className="relative z-10 space-y-1.5">
                <div className="h-3 w-3/4 skeleton-shimmer rounded bg-white/70" />
                <div className="h-2.5 w-1/3 skeleton-shimmer rounded bg-white/55" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Button Skeleton */}
      <div className="px-5 pb-5">
        <div className="h-9 w-full glass-panel-subtle rounded-xl skeleton-shimmer" />
      </div>
    </div>
  )
}
