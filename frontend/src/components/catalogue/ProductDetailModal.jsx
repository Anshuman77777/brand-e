import { useEffect } from 'react'

export default function ProductDetailModal({ product, onClose, onEdit, onDelete }) {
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

  if (!product) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-base-100 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-base-300 flex flex-col">
        {/* Header matching wireframe: Prod 1 */}
        <div className="p-5 border-b border-base-200 flex items-center justify-between bg-base-200/50">
          <h2 className="text-xl font-extrabold text-base-content leading-tight">
            {product.name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn btn-sm btn-circle btn-ghost text-base-content/70 hover:text-base-content"
          >
            ✕
          </button>
        </div>

        {/* Content Body matching wireframe (Name, Price, Desc, Image) */}
        <div className="p-6 space-y-4">
          {product.imageUrl && (
            <div className="h-52 bg-base-200 rounded-xl overflow-hidden border border-base-200">
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="space-y-3">
            <div>
              <span className="text-xs font-bold uppercase text-base-content/60 block">Name</span>
              <p className="text-base font-semibold text-base-content mt-0.5">{product.name}</p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase text-base-content/60 block">Price</span>
              <p className="text-xl font-bold text-base-content mt-0.5">₹{product.price}</p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase text-base-content/60 block">Category</span>
              <p className="text-sm font-medium text-base-content/80 mt-0.5">{product.category}</p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase text-base-content/60 block">Desc</span>
              <p className="text-sm text-base-content/90 leading-relaxed bg-base-200/40 p-3 rounded-xl border border-base-200 mt-1">
                {product.description || 'No description available.'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer matching wireframe: Delete and Edit buttons */}
        <div className="p-4 border-t border-base-200 bg-base-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onDelete(product.id)}
            className="btn btn-sm btn-ghost text-error hover:bg-error/10 text-xs"
          >
            Delete
          </button>

          <button
            type="button"
            onClick={() => onEdit(product)}
            className="btn btn-sm btn-neutral px-6 text-xs font-semibold"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  )
}
