export default function CategoryCard({
  categoryName,
  products,
  onClickViewAll,
}) {
  const previewProducts = products.slice(0, 4)

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">

      {/* Category Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {categoryName}
          </h3>

          <p className="mt-0.5 text-xs text-slate-400">
            Product collection
          </p>
        </div>

        <span className="ml-3 shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-600">
          {products.length} items
        </span>
      </div>

      {/* Product Preview */}
      <div className="p-5">
        {products.length === 0 ? (
          <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M4 19V5" />
                <path d="M4 19h16" />
                <path d="M8 16v-4" />
                <path d="M12 16V8" />
                <path d="M16 16v-6" />
              </svg>
            </div>

            <p className="mt-3 text-sm font-medium text-slate-600">
              No products yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Products added to this category will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {previewProducts.map((prod) => (
              <div
                key={prod.id}
                className="group relative h-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
              >
                {prod.imageUrl ? (
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-400">
                    No Image
                  </div>
                )}

                {/* Top Stock Badge if low or out of stock */}
                {prod.stockQuantity !== undefined && prod.stockQuantity <= 0 ? (
                  <div className="absolute left-1.5 top-1.5 z-10 rounded-md bg-red-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
                    Out of Stock
                  </div>
                ) : prod.stockQuantity !== undefined && prod.stockQuantity <= (prod.lowStockThreshold || 3) ? (
                  <div className="absolute left-1.5 top-1.5 z-10 rounded-md bg-amber-500/90 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
                    {prod.stockQuantity} left
                  </div>
                ) : null}

                {/* Gradient */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 pt-7">
                  <p className="truncate text-xs font-semibold leading-tight text-white">
                    {prod.name}
                  </p>

                  <div className="mt-0.5 flex items-center justify-between">
                    <p className="text-[11px] font-medium text-slate-200">
                      ₹{prod.price}
                    </p>
                    {prod.stockQuantity !== undefined && prod.stockQuantity > (prod.lowStockThreshold || 3) && (
                      <span className="text-[10px] text-emerald-300 font-medium">
                        Qty: {prod.stockQuantity}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Empty Slots */}
            {Array.from({
              length: Math.max(0, 4 - previewProducts.length),
            }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50"
              >
                <span className="text-xs text-slate-300">
                  Empty
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View All */}
      <div className="px-5 pb-5">
        <button
          type="button"
          onClick={() => onClickViewAll(categoryName)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600"
        >
          View all products

          <svg
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  )
}