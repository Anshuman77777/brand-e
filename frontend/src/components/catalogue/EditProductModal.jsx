import { useEffect, useState } from 'react'

export default function EditProductModal({ product, isOpen, onClose, onSave, categories = ['Makeup', 'Clothes', 'Jewellery', 'Electronics'] }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState(categories[0] || 'Makeup')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')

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

  useEffect(() => {
    if (product) {
      setName(product.name || '')
      setPrice(product.price || '')
      setCategory(product.category || categories[0] || 'Makeup')
      setDescription(product.description || '')
      setImageUrl(product.imageUrl || '')
    }
  }, [product, categories])

  if (!isOpen) return null

  const handleImageFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const localUrl = URL.createObjectURL(file)
      setImageUrl(localUrl)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      name,
      price: parseFloat(price) || 0,
      category,
      description,
      imageUrl,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-base-100 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-base-300 flex flex-col">
        <div className="p-5 border-b border-base-200 flex items-center justify-between bg-base-200/50">
          <h2 className="text-lg font-bold text-base-content">Edit Product</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn btn-sm btn-circle btn-ghost">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label text-xs font-bold uppercase text-base-content/70">Name</label>
            <input
              type="text"
              required
              className="input input-bordered w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label text-xs font-bold uppercase text-base-content/70">Price (₹)</label>
              <input
                type="number"
                required
                className="input input-bordered w-full font-semibold"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div>
              <label className="label text-xs font-bold uppercase text-base-content/70">Category</label>
              <select
                className="select select-bordered w-full text-xs"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label text-xs font-bold uppercase text-base-content/70">Description</label>
            <textarea
              rows={3}
              className="textarea textarea-bordered w-full text-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="label text-xs font-bold uppercase text-base-content/70">
              Update Product Image
            </label>
            <input
              type="file"
              accept="image/*"
              className="file-input file-input-bordered w-full text-xs"
              onChange={handleImageFileChange}
            />
          </div>

          <div className="pt-3 flex justify-end border-t border-base-200">
            <button type="submit" className="btn btn-neutral px-6 w-full sm:w-auto">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
