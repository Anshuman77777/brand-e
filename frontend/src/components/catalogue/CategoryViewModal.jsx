import { useEffect, useState } from 'react'

export default function CategoryViewModal({
  categoryName,
  products,
  onClose,
  onProductClick,
  onDeleteCategory,
}) {
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  // Lock background scrolling while modal is open
  useEffect(() => {
    if (!categoryName) return

    const originalBodyOverflow = document.body.style.overflow
    const originalHtmlOverflow = document.documentElement.style.overflow

    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalBodyOverflow
      document.documentElement.style.overflow = originalHtmlOverflow
    }
  }, [categoryName])

  if (!categoryName) return null

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                Category View
              </p>

              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
                {categoryName}
              </h2>

              <p className="mt-0.5 text-xs text-slate-400">
                {products.length}{' '}
                {products.length === 1 ? 'product' : 'products'} in this
                category
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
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
        <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6 sm:p-7">
          {products.length === 0 ? (
            <div className="flex min-h-[350px] flex-col items-center justify-center text-center">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect
                    x="3"
                    y="3"
                    width="18"
                    height="18"
                    rx="2"
                  />
                  <path d="M8 12h8" />
                </svg>
              </div>

              <h3 className="mt-4 text-sm font-semibold text-slate-700">
                No products available
              </h3>

              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
                There are currently no products in the {categoryName}{' '}
                category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => onProductClick(prod)}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
                >
                  {/* Image */}
                  <div className="relative h-44 overflow-hidden bg-slate-100">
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

                    {/* Stock Status Badge */}
                    <div className="absolute left-2.5 top-2.5 z-10">
                      {prod.stockQuantity !== undefined && prod.stockQuantity <= 0 ? (
                        <span className="rounded-full bg-red-600/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm backdrop-blur-sm">
                          Out of Stock
                        </span>
                      ) : prod.stockQuantity !== undefined && prod.stockQuantity <= (prod.lowStockThreshold || 3) ? (
                        <span className="rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm backdrop-blur-sm">
                          Low Stock ({prod.stockQuantity})
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm backdrop-blur-sm">
                          {prod.stockQuantity} in stock
                        </span>
                      )}
                    </div>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100">
                      <div className="w-full p-3">
                        <span className="text-xs font-medium text-white">
                          View product
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {prod.name}
                    </h3>

                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-sm font-bold text-violet-600">
                        ₹{prod.price}
                      </p>

                      <span className="text-xs font-medium text-slate-400">
                        Qty: {prod.stockQuantity ?? 0}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-start border-t border-slate-100 bg-white px-6 py-4 sm:px-7">
          <button
            type="button"
            onClick={() => setIsDeleteConfirmOpen(true)}
            className="rounded-xl px-3 py-2 text-xs font-medium text-red-500 transition hover:bg-red-50 hover:text-red-600"
          >
            Delete category
          </button>

        </div>

        {isDeleteConfirmOpen && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/30 p-5 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
              <h3 className="text-base font-bold text-slate-900">
                Delete {categoryName}?
              </h3>
              <p className="mt-2 text-sm leading-5 text-slate-500">
                This will permanently delete the category and all products inside it.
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
                      await onDeleteCategory(categoryName)
                    } finally {
                      setIsDeleting(false)
                    }
                  }}
                  className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Delete category'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}