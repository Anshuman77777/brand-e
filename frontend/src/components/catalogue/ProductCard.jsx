export default function ProductCard({
  product,
  onClick,
  onEdit,
}) {
  const stockQty = product.stockQuantity !== undefined ? product.stockQuantity : 0
  const threshold = product.lowStockThreshold !== undefined ? product.lowStockThreshold : 3
  const isOutOfStock = stockQty <= 0
  const isLowStock = !isOutOfStock && stockQty <= threshold

  return (
    <div
      onClick={() => onClick(product)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-violet-300 hover:shadow-md cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-400">
            No Image
          </div>
        )}

        {/* Stock Badge */}
        <div className="absolute left-3 top-3 z-10">
          {isOutOfStock ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600/90 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              Low Stock ({stockQty})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2 py-0.5 text-[11px] font-medium text-white shadow-sm backdrop-blur-sm">
              {stockQty} in stock
            </span>
          )}
        </div>

        {/* Category Pill */}
        <div className="absolute right-3 top-3 z-10">
          <span className="rounded-full bg-slate-900/70 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
            {product.category}
          </span>
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100">
          <div className="w-full p-3 text-right">
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-sm backdrop-blur-sm">
              Quick view
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* Info Container */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-violet-600 transition-colors">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-2 text-xs text-slate-500 flex-1">
          {product.description || 'No description available.'}
        </p>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <p className="text-base font-bold text-violet-600">
            ₹{product.price}
          </p>

          <span className="text-xs font-semibold text-slate-400">
            Qty: <span className={isOutOfStock ? 'text-red-500 font-bold' : isLowStock ? 'text-amber-600 font-bold' : 'text-slate-700'}>{stockQty}</span>
          </span>
        </div>
      </div>
    </div>
  )
}
