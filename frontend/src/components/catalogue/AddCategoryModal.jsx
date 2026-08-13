import { useEffect, useState } from 'react'

export default function AddCategoryModal({ isOpen, onClose, onAddCategory }) {
  const [categoryName, setCategoryName] = useState('')

  // Completely lock background scrolling on html and body while modal is open
  useEffect(() => {
    if (isOpen) {
      const originalBodyOverflow = document.body.style.overflow
      const originalHtmlOverflow = document.documentElement.style.overflow

      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'

      return () => {
        document.body.style.overflow = originalBodyOverflow
        document.documentElement.style.overflow = originalHtmlOverflow
      }
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!categoryName.trim()) return

    onAddCategory(categoryName.trim())
    setCategoryName('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-base-100 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-base-300 flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-base-200 flex items-center justify-between bg-base-200/40">
          <h2 className="text-lg font-extrabold text-base-content">Add New Category</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn btn-sm btn-circle btn-ghost">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label text-xs font-bold uppercase text-base-content/70">
              Category Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Footwear, Skincare, Handbags..."
              className="input input-bordered w-full text-sm"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
            />
          </div>

          <div className="pt-2 flex justify-end border-t border-base-200">
            <button
              type="submit"
              disabled={!categoryName.trim()}
              className="btn btn-neutral w-full sm:w-auto px-6 text-xs font-semibold"
            >
              Save Category
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
