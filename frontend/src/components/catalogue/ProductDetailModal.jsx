import { useEffect, useState } from 'react'

export default function ProductDetailModal({
  product,
  onClose,
  onEdit,
  onDelete,
  onBack,
  onUpdateStock,
}) {
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [isUpdatingStock, setIsUpdatingStock] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Lock background scrolling while modal is open
  useEffect(() => {
    if (!product) return

    const originalBodyOverflow = document.body.style.overflow
    const originalHtmlOverflow = document.documentElement.style.overflow

    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalBodyOverflow
      document.documentElement.style.overflow = originalHtmlOverflow
    }
  }, [product])

  if (!product) return null

  const stockQty = product.stockQuantity !== undefined ? product.stockQuantity : 0
  const threshold = product.lowStockThreshold !== undefined ? product.lowStockThreshold : 3
  const isOutOfStock = stockQty <= 0
  const isLowStock = !isOutOfStock && stockQty <= threshold

  const handleStockChange = async (newStock) => {
    if (newStock < 0 || !onUpdateStock || isUpdatingStock) return
    setIsUpdatingStock(true)
    try {
      await onUpdateStock(product.id, newStock)
    } finally {
      setIsUpdatingStock(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex min-w-0 items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to category"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </button>
            )}

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                Product Details
              </p>

              <h2 className="mt-0.5 truncate text-lg font-bold text-slate-900">
                {product.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6">

          {/* Product Image */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-60 w-full object-cover"
              />
            ) : (
              <div className="flex h-60 items-center justify-center text-sm font-medium text-slate-400">
                No Image Available
              </div>
            )}

            {/* Floating Stock Badge on Image */}
            <div className="absolute left-3 top-3">
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/90 px-3 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/90 px-3 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                  Low Stock ({stockQty} left)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 px-3 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  In Stock ({stockQty})
                </span>
              )}
            </div>
          </div>

          {/* Product Information */}
          <div className="mt-6 space-y-5">

            {/* Name + Price */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Product Name
                </p>

                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {product.name}
                </h3>
              </div>

              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Price
                </p>

                <p className="mt-1 text-xl font-bold text-violet-600">
                  ₹{product.price}
                </p>
              </div>
            </div>

            {/* Category & Stock Status Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Category
                </p>

                <div className="mt-2 inline-flex items-center rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-600">
                  {product.category}
                </div>
              </div>

              {/* Quick Stock Controls */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Stock Level
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStockChange(stockQty - 1)}
                    disabled={stockQty <= 0 || isUpdatingStock}
                    aria-label="Decrease stock"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                  >
                    -
                  </button>

                  <span className="min-w-[2.5rem] text-center text-sm font-bold text-slate-900">
                    {isUpdatingStock ? '...' : stockQty}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStockChange(stockQty + 1)}
                    disabled={isUpdatingStock}
                    aria-label="Increase stock"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Description
              </p>

              <div className="mt-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm leading-6 text-slate-600">
                  {product.description || 'No description available.'}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-6 py-4">

          <button
            type="button"
            onClick={() => setIsDeleteConfirmOpen(true)}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <span className="flex items-center gap-2">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v5" />
                <path d="M14 11v5" />
              </svg>

              Delete
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(product)}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </svg>

            Edit Product
          </button>

        </div>

        {isDeleteConfirmOpen && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/30 p-5 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
              <h3 className="text-base font-bold text-slate-900">
                Delete {product.name}?
              </h3>
              <p className="mt-2 text-sm leading-5 text-slate-500">
                This product and its stored image will be removed permanently.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  disabled={isDeleting}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={async () => {
                    if (isDeleting) return
                    setIsDeleting(true)
                    try {
                      await onDelete(product.id)
                    } finally {
                      setIsDeleting(false)
                    }
                  }}
                  className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Delete product'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}