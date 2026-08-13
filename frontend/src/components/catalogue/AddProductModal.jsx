import { useEffect, useState } from 'react'
import { suggestCategoryAndPrice } from '../../services/productService'

export default function AddProductModal({ isOpen, onClose, onAddProduct, categories = ['Makeup', 'Clothes', 'Jewellery', 'Electronics'] }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categories[0] || 'Makeup')
  const [price, setPrice] = useState('')

  // Image Upload state
  const [selectedFile, setSelectedFile] = useState(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState('')

  // Flow State Machine:
  const [pricingMode, setPricingMode] = useState(null)
  const [aiResult, setAiResult] = useState(null)
  const [isAiLoading, setIsAiLoading] = useState(false)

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

  // Reset modal state
  const handleClose = () => {
    setName('')
    setDescription('')
    setCategory(categories[0] || 'Makeup')
    setPrice('')
    setSelectedFile(null)
    setImagePreviewUrl('')
    setPricingMode(null)
    setAiResult(null)
    setIsAiLoading(false)
    onClose()
  }

  // File Upload Handlers
  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0]
    if (file) {
      setSelectedFile(file)
      setImagePreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      setSelectedFile(file)
      setImagePreviewUrl(URL.createObjectURL(file))
    }
  }

  // Action 1: Click "AI Suggestion"
  const handleTriggerAi = () => {
    if (!name.trim()) return
    setIsAiLoading(true)
    setPricingMode('AI_PENDING')

    setTimeout(() => {
      const result = suggestCategoryAndPrice(name, description)
      setAiResult(result)
      setIsAiLoading(false)
      setPricingMode('AI_SUGGESTED')
    }, 450)
  }

  // Action 2: Click "Add Manually"
  const handleTriggerManual = () => {
    setPricingMode('MANUAL')
  }

  // Action 3: Click "Accept Suggestion"
  const handleAcceptAi = () => {
    if (aiResult) {
      setCategory(aiResult.category)
      setPrice(aiResult.suggestedPrice.toString())
      setPricingMode('ACCEPTED')
    }
  }

  // Action 4: Click "Reject Suggestion"
  const handleRejectAi = () => {
    setAiResult(null)
    setPricingMode('MANUAL')
  }

  // Final Form Submission
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    if (!price || parseFloat(price) <= 0) return

    const newProduct = {
      id: `prod-${Date.now()}`,
      name,
      category: category || categories[0] || 'Makeup',
      price: parseFloat(price) || 0,
      description,
      imageUrl: imagePreviewUrl || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80',
    }

    onAddProduct(newProduct)
    handleClose()
  }

  const canSubmit = name.trim() && price && (pricingMode === 'MANUAL' || pricingMode === 'ACCEPTED')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="bg-base-100 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-base-300 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-base-200 flex items-center justify-between bg-base-200/40">
          <div>
            <h2 className="text-xl font-extrabold text-base-content">Add Product</h2>
            <p className="text-xs text-base-content/60">Fill details, then select pricing & category mode</p>
          </div>
          <button type="button" onClick={handleClose} aria-label="Close" className="btn btn-sm btn-circle btn-ghost">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* 1. Product Name */}
          <div>
            <label className="label text-xs font-bold uppercase text-base-content/70">Product Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Velvet Matte Lipstick"
              className="input input-bordered w-full text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* 2. Image File Upload Dropzone */}
          <div>
            <label className="label text-xs font-bold uppercase text-base-content/70">
              Product Image *
            </label>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="border-2 border-dashed border-base-300 hover:border-base-400 rounded-xl p-4 text-center bg-base-200/30 transition-colors"
            >
              {imagePreviewUrl ? (
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={imagePreviewUrl}
                    alt="Preview"
                    className="h-28 object-cover rounded-lg border border-base-300"
                  />
                  <p className="text-xs text-base-content/80 font-medium">
                    {selectedFile ? selectedFile.name : 'Image attached'}
                  </p>
                  <label className="btn btn-xs btn-outline rounded-lg text-[11px] cursor-pointer">
                    Change Image
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center gap-1 py-2">
                  <div className="text-xl text-base-content/40">📷</div>
                  <p className="text-xs font-semibold text-base-content/70">
                    Click to upload or drag & drop image
                  </p>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              )}
            </div>
          </div>

          {/* 3. Description */}
          <div>
            <label className="label text-xs font-bold uppercase text-base-content/70">Description</label>
            <textarea
              rows={2}
              placeholder="Enter product description..."
              className="textarea textarea-bordered w-full text-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* 4. MODE SELECTION STEP */}
          <div className="pt-2 border-t border-base-200">
            <label className="label text-xs font-bold uppercase text-base-content/70 mb-1">
              Select Pricing & Category Method
            </label>

            {pricingMode === null && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleTriggerAi}
                  disabled={!name.trim() || isAiLoading}
                  className="btn btn-neutral btn-outline rounded-xl text-xs font-semibold py-2.5 h-auto flex flex-col items-center gap-1 border-base-300"
                >
                  <span className="text-base">✨</span>
                  <span>AI Suggestion</span>
                </button>

                <button
                  type="button"
                  onClick={handleTriggerManual}
                  className="btn btn-neutral btn-outline rounded-xl text-xs font-semibold py-2.5 h-auto flex flex-col items-center gap-1 border-base-300"
                >
                  <span className="text-base">✏️</span>
                  <span>Add Manually</span>
                </button>
              </div>
            )}

            {/* State A: Loading AI */}
            {pricingMode === 'AI_PENDING' && (
              <div className="p-4 bg-base-200/50 rounded-xl border border-base-300 text-center text-xs space-y-2">
                <span className="loading loading-spinner loading-sm"></span>
                <p className="font-semibold opacity-70">Calculating Category & Price Suggestion...</p>
              </div>
            )}

            {/* State B: AI Suggestion Result */}
            {pricingMode === 'AI_SUGGESTED' && aiResult && (
              <div className="p-4 bg-base-200/60 rounded-xl border border-base-300 space-y-3">
                <div className="text-xs font-bold text-base-content uppercase tracking-wider">
                  AI Recommendation
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs bg-base-100 p-3 rounded-lg border border-base-200">
                  <div>
                    <span className="opacity-60 block">Suggested Category:</span>
                    <span className="font-bold text-sm text-base-content">{aiResult.category}</span>
                  </div>
                  <div>
                    <span className="opacity-60 block">Suggested Price:</span>
                    <span className="font-bold text-sm text-base-content">₹{aiResult.suggestedPrice}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleAcceptAi}
                    className="btn btn-sm btn-neutral flex-1 text-xs font-semibold"
                  >
                    ✓ Accept Suggestion
                  </button>
                  <button
                    type="button"
                    onClick={handleRejectAi}
                    className="btn btn-sm btn-outline flex-1 text-xs font-semibold"
                  >
                    ✕ Reject Suggestion
                  </button>
                </div>
              </div>
            )}

            {/* State C: Accepted AI Suggestion Summary */}
            {pricingMode === 'ACCEPTED' && (
              <div className="p-3 bg-base-200/60 rounded-xl border border-base-300 flex items-center justify-between text-xs">
                <div>
                  <span className="text-base-content/60 block">Accepted Category & Price:</span>
                  <span className="font-bold text-base-content">
                    {category} — ₹{price}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPricingMode(null)}
                  className="btn btn-xs btn-ghost text-xs underline"
                >
                  Change
                </button>
              </div>
            )}

            {/* State D: Manual Entry */}
            {pricingMode === 'MANUAL' && (
              <div className="space-y-3 animate-fadeIn pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-base-content/80">Manual Entry</span>
                  <button
                    type="button"
                    onClick={() => setPricingMode(null)}
                    className="text-[11px] text-base-content/50 hover:underline"
                  >
                    Back to choices
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label text-xs font-bold uppercase text-base-content/70">Category *</label>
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

                  <div>
                    <label className="label text-xs font-bold uppercase text-base-content/70">Price (₹) *</label>
                    <input
                      type="number"
                      required
                      placeholder="₹0"
                      className="input input-bordered w-full text-sm font-semibold"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-3 flex justify-end border-t border-base-200">
            <button
              type="submit"
              disabled={!canSubmit}
              className="btn btn-neutral w-full sm:w-auto px-8 text-xs font-semibold"
            >
              Add Product
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
