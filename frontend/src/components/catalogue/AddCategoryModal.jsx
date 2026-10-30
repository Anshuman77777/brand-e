import { useState } from 'react'
import ModalShell from '../ui/ModalShell'

export default function AddCategoryModal({
  isOpen,
  onClose,
  onAddCategory,
  initialName = '',
}) {
  const [categoryName, setCategoryName] = useState(initialName)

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
      <ModalShell onClose={handleClose} ariaLabel="Add New Category" panelClassName="max-w-md">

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
        <form id="add-category-form" onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-6">

          <div>
            <label
              htmlFor="category-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Category Name
              <span className="ml-1 text-teal-600">*</span>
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

        </form>

        {/* Footer actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-white/50 px-6 pb-6 pt-5 sm:flex-row sm:justify-end">

          <button
            type="button"
            onClick={handleClose}
            className="w-full rounded-xl border border-white/55 bg-white/40 px-5 py-2.5 text-sm font-medium text-slate-600 backdrop-blur-md transition hover:bg-white/60 sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="add-category-form"
            disabled={!categoryName.trim()}
            className="w-full btn-glass-primary disabled:opacity-50"
          >
            Save Category
          </button>

        </div>
      </ModalShell>
  )
}