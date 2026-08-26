import { useEffect, useState } from 'react'
import { getFriendlyErrorMessage } from '../../services/productService'

export default function EditProductModal({
  product,
  isOpen,
  onClose,
  onSave,
  categories = ['Makeup', 'Clothes', 'Jewellery', 'Electronics'],
}) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState(categories[0] || 'Makeup')
  const [description, setDescription] = useState('')
  const [stockQuantity, setStockQuantity] = useState('0')
  const [lowStockThreshold, setLowStockThreshold] = useState('3')
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  // Lock background scrolling while modal is open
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

  // Load product data into form
  useEffect(() => {
    if (!product) return

    setName(product.name || '')
    setPrice(product.price || '')
    setCategory(product.category || categories[0] || 'Makeup')
    setDescription(product.description || '')
    setStockQuantity(product.stockQuantity !== undefined ? product.stockQuantity.toString() : '0')
    setLowStockThreshold(product.lowStockThreshold !== undefined ? product.lowStockThreshold.toString() : '3')
    setImageUrl(product.imageUrl || '')
    setImageFile(null)
  }, [product, categories])

  if (!isOpen) return null

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const localUrl = URL.createObjectURL(file)
    setImageFile(file)
    setImageUrl(localUrl)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name.trim()) return
    if (!price || parseFloat(price) <= 0) return

    setIsSaving(true)
    setSaveError('')

    try {
      const parsedStock = Math.max(0, parseInt(stockQuantity, 10) || 0)
      const parsedThreshold = Math.max(0, parseInt(lowStockThreshold, 10) || 3)

      const saved = await onSave({
        name: name.trim(),
        price: parseFloat(price) || 0,
        category,
        description: description.trim(),
        stockQuantity: parsedStock,
        lowStockThreshold: parsedThreshold,
        imageUrl,
        imageFile,
      })

      if (saved === false) {
        setSaveError('Product could not be saved. Check the catalogue error above.')
      }
    } catch (error) {
      setSaveError(getFriendlyErrorMessage(error, 'Product could not be updated. Please try again.'))
    } finally {
      setIsSaving(false)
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
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
              </svg>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Edit Product
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Update your product information.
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

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 overflow-y-auto p-6"
        >
          {/* Name */}
          <div>
            <label
              htmlFor="edit-product-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Product Name
              <span className="ml-1 text-violet-600">*</span>
            </label>

            <input
              id="edit-product-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />
          </div>

          {/* Price + Category */}
          <div className="grid gap-4 sm:grid-cols-2">

            <div>
              <label
                htmlFor="edit-product-price"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Price (₹)
                <span className="ml-1 text-violet-600">*</span>
              </label>

              <input
                id="edit-product-price"
                type="number"
                min="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>

            <div>
              <label
                htmlFor="edit-product-category"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Category
                <span className="ml-1 text-violet-600">*</span>
              </label>

              <select
                id="edit-product-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Stock & Low Stock Threshold */}
          <div className="grid gap-4 sm:grid-cols-2">

            <div>
              <label
                htmlFor="edit-product-stock"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Stock Quantity (Units)
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStockQuantity((prev) => Math.max(0, (parseInt(prev, 10) || 0) - 1).toString())}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 font-bold hover:bg-slate-100"
                >
                  -
                </button>
                <input
                  id="edit-product-stock"
                  type="number"
                  min="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 text-center outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
                <button
                  type="button"
                  onClick={() => setStockQuantity((prev) => ((parseInt(prev, 10) || 0) + 1).toString())}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 font-bold hover:bg-slate-100"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-product-low-stock"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Low Stock Threshold
              </label>

              <input
                id="edit-product-low-stock"
                type="number"
                min="0"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>

          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="edit-product-description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description
            </label>

            <textarea
              id="edit-product-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />
          </div>

          {/* Image */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Product Image
            </label>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

              {imageUrl && (
                <div className="mb-4 flex items-center gap-4">
                  <img
                    src={imageUrl}
                    alt={name || 'Product preview'}
                    className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700">
                      Current image
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Choose another image below to replace it.
                    </p>
                  </div>
                </div>
              )}

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-600">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M12 16V4" />
                  <path d="m7 9 5-5 5 5" />
                  <path d="M5 20h14" />
                </svg>

                Update Product Image

                <input
                  type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  className="hidden"
                  onChange={handleImageFileChange}
                />
              </label>

            </div>
          </div>

          {/* Footer */}
          {saveError && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
              {saveError}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="w-full rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || !name.trim() || !price || parseFloat(price) <= 0}
              className="w-full rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 sm:w-auto"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>

          </div>
        </form>
      </div>
    </div>
  )
}