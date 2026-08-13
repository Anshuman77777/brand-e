import { useEffect } from 'react'

export default function CategoryViewModal({ categoryName, products, onClose, onProductClick }) {
  // Completely lock background scrolling on html and body
  useEffect(() => {
    const originalBodyOverflow = document.body.style.overflow
    const originalHtmlOverflow = document.documentElement.style.overflow

    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalBodyOverflow
      document.documentElement.style.overflow = originalHtmlOverflow
    }
  }, [])

  if (!categoryName) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-base-100 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-base-300">
        {/* Header matching wireframe sketch: Category: Makeup */}
        <div className="p-5 border-b border-base-200 flex items-center justify-between bg-base-200/50">
          <div>
            <span className="text-xs uppercase tracking-wider text-base-content/60 font-bold">Category View</span>
            <h2 className="text-2xl font-extrabold text-base-content">
              Category: {categoryName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn btn-sm btn-circle btn-ghost text-base-content/70 hover:text-base-content"
          >
            ✕
          </button>
        </div>

        {/* Product Grid Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-base-200/20">
          {products.length === 0 ? (
            <div className="text-center py-16 text-base-content/60">
              No products available in {categoryName}.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => onProductClick(prod)}
                  className="card bg-base-100 border border-base-200 shadow-xs hover:shadow-md hover:border-base-400 cursor-pointer transition-all duration-200 overflow-hidden group"
                >
                  <figure className="h-40 bg-base-200 overflow-hidden relative">
                    {prod.imageUrl ? (
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full text-xs text-base-content/40 font-medium">
                        No Image
                      </div>
                    )}
                  </figure>
                  <div className="card-body p-4 space-y-1">
                    <h3 className="font-bold text-base text-base-content line-clamp-1">
                      {prod.name}
                    </h3>
                    <p className="text-sm font-semibold text-base-content">₹{prod.price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
