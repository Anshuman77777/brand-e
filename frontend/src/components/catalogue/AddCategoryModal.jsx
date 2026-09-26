import { useEffect, useState } from 'react'

export default function AddCategoryModal({
  isOpen,
  onClose,
  onAddCategory,
  initialName = '',
}) {
  const [categoryName, setCategoryName] = useState(initialName)

  useEffect(() => {
    if (!isOpen) return

    const originalBodyOverflow = document.body.style.overflow
    const originalHtmlOverflow = document.documentElement.style.overflow

    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalBodyOverflow
      document.documentElement.style.overflow = originalHtmlOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmedName = categoryName.trim()

    if (!trimmedName) return

    onAddCategory(trimmedName)
    setCategoryName('')
    onClose()
  }

  const handleClose = () => {
    setCategoryName('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center glass-surface-modal p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose()
        }
      }}
    >
      <div className="w-full max-w-md glass-surface-1 border-glass rounded-3xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/50 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="icon-chip">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Add New Category
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Create a category for your brand content.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/55 hover:text-slate-700"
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          <div>
            <label
              htmlFor="category-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Category Name
              <span className="ml-1 text-violet-600">*</span>
            </label>

            <input
              id="category-name"
              type="text"
              required
              autoFocus
              placeholder="e.g. Footwear, Skincare, Handbags..."
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="input-glass"
            />

            <p className="mt-2 text-xs text-slate-400">
              Choose a clear name that describes the category.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-white/50 pt-5 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl border border-white/55 bg-white/40 px-5 py-2.5 text-sm font-medium text-slate-600 backdrop-blur-md transition hover:bg-white/60 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!categoryName.trim()}
              className="w-full btn-glass-primary disabled:opacity-50"
            >
              Save Category
            </button>

          </div>
        </form>
      </div>
    </div>
  )
}