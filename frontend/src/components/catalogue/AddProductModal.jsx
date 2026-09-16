import { useEffect, useRef, useState } from 'react'
import { getFriendlyErrorMessage, suggestCategoryAndPrice } from '../../services/productService'

export default function AddProductModal({
  isOpen,
  onClose,
  onAddProduct,
  categories = [],
  existingProducts = [],
  onMissingCategory,
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categories[0] || 'Makeup')
  const [price, setPrice] = useState('')
  const [stockQuantity, setStockQuantity] = useState('0')
  const [lowStockThreshold, setLowStockThreshold] = useState('3')

  const [selectedFile, setSelectedFile] = useState(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState('')

  const [pricingMode, setPricingMode] = useState(null)
  const [pricingInstructions, setPricingInstructions] = useState('')
  const [showPromptBox, setShowPromptBox] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const formRef = useRef(null)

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

  const handleClose = () => {
    setName('')
    setDescription('')
    setCategory(categories[0] || 'Makeup')
    setPrice('')
    setStockQuantity('0')
    setLowStockThreshold('3')
    setSelectedFile(null)
    setImagePreviewUrl('')
    setPricingMode(null)
    setPricingInstructions('')
    setShowPromptBox(false)
    setAiResult(null)
    setIsAiLoading(false)
    setAiError('')
    setIsSubmitting(false)
    onClose()
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    setSelectedFile(file)
    setImagePreviewUrl(URL.createObjectURL(file))
  }

  const handleDrop = (e) => {
    e.preventDefault()

    const file = e.dataTransfer.files?.[0]

    if (!file) return

    setSelectedFile(file)
    setImagePreviewUrl(URL.createObjectURL(file))
  }

  const handleTriggerAi = async () => {
    if (!name.trim()) return

    setIsAiLoading(true)
    setAiError('')
    setPricingMode('AI_PENDING')

    try {
      const result = await suggestCategoryAndPrice(
        name,
        description,
        categories,
        existingProducts,
        pricingInstructions,
      )
      setAiResult(result)
      setPricingMode('AI_SUGGESTED')
    } catch (error) {
      setAiError(getFriendlyErrorMessage(error, 'Unable to generate AI suggestion. You can enter details manually.'))
      setPricingMode(null)
    } finally {
      setIsAiLoading(false)
    }
  }

  const handleTriggerManual = () => {
    setPricingMode('MANUAL')
  }

  const handleAcceptAi = () => {
    if (!aiResult) return

    if (!aiResult.categoryExists) return

    setCategory(aiResult.category)
    setPrice(aiResult.suggestedPrice.toString())
    setPricingMode('ACCEPTED')
  }

  const handleAddSuggestedCategory = () => {
    if (!aiResult?.suggestedCategory || !onMissingCategory) return

    onMissingCategory(aiResult.suggestedCategory)
  }

  const handleRejectAi = () => {
    setAiResult(null)
    setPricingMode('MANUAL')
  }

  const handleEditProductDetails = () => {
    setAiResult(null)
    setAiError('')
    setPricingMode(null)
    formRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name.trim()) return
    if (!price || parseFloat(price) <= 0) return
    if (isSubmitting) return

    setIsSubmitting(true)
    try {
      const parsedStock = Math.max(0, parseInt(stockQuantity, 10) || 0)
      const parsedThreshold = Math.max(0, parseInt(lowStockThreshold, 10) || 3)

      const newProduct = {
        id: `prod-${Date.now()}`,
        name: name.trim(),
        category: category || categories[0] || 'Makeup',
        price: parseFloat(price) || 0,
        stockQuantity: parsedStock,
        lowStockThreshold: parsedThreshold,
        description: description.trim(),
        imageUrl: imagePreviewUrl,
        imageFile: selectedFile,
      }

      const wasAdded = await onAddProduct(newProduct)
      if (wasAdded !== false) {
        handleClose()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const canSubmit =
    name.trim() &&
    selectedFile &&
    price &&
    parseFloat(price) > 0 &&
    (pricingMode === 'MANUAL' || pricingMode === 'ACCEPTED')

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose()
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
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
                Add Product
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Add product details and choose how to set pricing.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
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
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-6 overflow-y-auto p-6"
        >

          {/* Product Name */}
          <div>
            <label
              htmlFor="product-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Product Name
              <span className="ml-1 text-violet-600">*</span>
            </label>

            <input
              id="product-name"
              type="text"
              required
              placeholder="e.g. Velvet Matte Lipstick"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />
          </div>

          {/* Product Image */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Product Image
              <span className="ml-1 text-violet-600">*</span>
            </label>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 text-center transition hover:border-violet-300 hover:bg-violet-50/30"
            >
              {imagePreviewUrl ? (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={imagePreviewUrl}
                    alt="Product preview"
                    className="h-32 w-32 rounded-2xl border border-slate-200 object-cover shadow-sm"
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {selectedFile?.name || 'Image attached'}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Product image selected successfully.
                    </p>
                  </div>

                  <label className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50">
                    Change Image

                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center py-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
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
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    Click to upload or drag & drop
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    PNG, JPG or JPEG
                  </p>

                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="product-description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description
            </label>

            <textarea
              id="product-description"
              rows={3}
              placeholder="Enter product description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />
          </div>

          {/* Pricing & Category */}
          <div className="border-t border-slate-100 pt-5">

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Pricing & Category
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Choose AI-powered suggestions or enter the details manually.
              </p>
            </div>

            {/* Mode Selection or Prompt Box */}
            {(pricingMode === null || pricingMode === 'AI_PENDING' || pricingMode === 'AI_SUGGESTED') && (
              <div className="space-y-4">
                {/* Add Product Prompt Button or Prompt Box */}
                {!showPromptBox ? (
                  pricingMode === null && (
                    <button
                      type="button"
                      onClick={() => setShowPromptBox(true)}
                      className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-700 transition hover:border-violet-400 hover:bg-violet-50/50 hover:text-violet-700"
                    >
                      <svg className="h-4 w-4 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                      <span>Add Product Prompt</span>
                      <span className="text-[10px] text-slate-400">(Optional)</span>
                    </button>
                  )
                ) : (
                  <div className={`rounded-2xl border transition-all ${
                    isAiLoading
                      ? 'border-slate-200 bg-slate-100/60 opacity-80'
                      : 'border-slate-200 bg-slate-50/70 focus-within:border-violet-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-50'
                  } p-4`}>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="pricing-instructions"
                          className="text-xs font-semibold text-slate-800"
                        >
                          Product Prompt
                        </label>
                        <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          Optional
                        </span>
                        {isAiLoading && (
                          <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-700">
                            Analyzing...
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-slate-400">
                          {pricingInstructions.length}/500
                        </span>

                        {!isAiLoading && (
                          <button
                            type="button"
                            onClick={() => setShowPromptBox(false)}
                            className="ml-1 text-slate-400 hover:text-slate-600 text-xs"
                            title="Close prompt box"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <textarea
                      id="pricing-instructions"
                      rows={2}
                      maxLength={500}
                      disabled={isAiLoading}
                      placeholder="Enter your prompt here..."
                      value={pricingInstructions}
                      onChange={(e) => setPricingInstructions(e.target.value)}
                      className={`w-full resize-y min-h-[56px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 ${
                        isAiLoading
                          ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                          : 'bg-white focus:border-violet-400 focus:ring-2 focus:ring-violet-100'
                      }`}
                    />
                  </div>
                )}

                {/* Initial Mode Selection Buttons */}
                {pricingMode === null && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={handleTriggerAi}
                      disabled={!name.trim() || isAiLoading}
                      className="group rounded-2xl border border-violet-200 bg-violet-50/50 p-4 text-left transition hover:border-violet-400 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                          ✨
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            AI Suggestion
                          </p>

                          <p className="mt-0.5 text-xs text-slate-500">
                            Get category & price suggestions
                          </p>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={handleTriggerManual}
                      className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                          ✏️
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            Add Manually
                          </p>

                          <p className="mt-0.5 text-xs text-slate-500">
                            Set category and price yourself
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* AI Loading */}
            {pricingMode === 'AI_PENDING' && (
              <div className="mt-4 rounded-2xl border border-violet-100 bg-violet-50/50 p-5 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
                </div>

                <p className="mt-3 text-sm font-semibold text-slate-800">
                  Calculating suggestion...
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  AI is analyzing your product details and pricing instructions.
                </p>
              </div>
            )}

            {/* AI Suggestion */}
            {pricingMode === 'AI_SUGGESTED' && aiResult && (
              <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50/40 p-5">

                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                    ✦
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {aiResult.isProductValid
                        ? 'AI Recommendation'
                        : aiResult.message?.toLowerCase().includes('pricing')
                        ? 'Pricing instructions need adjustment'
                        : 'Product details need clarification'}
                    </p>

                    <p className="text-xs text-slate-500">
                      {aiResult.isProductValid
                        ? 'Suggested values based on your product and pricing instructions.'
                        : aiResult.message}
                    </p>
                  </div>
                </div>

                {aiResult.isProductValid && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs text-slate-400">
                      Suggested Category
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {aiResult.categoryExists
                        ? aiResult.category
                        : aiResult.suggestedCategory || 'No matching category'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs text-slate-400">
                      Suggested Price
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      ₹{aiResult.suggestedPrice}
                    </p>
                  </div>

                  </div>
                )}

                <p className="mt-3 text-xs leading-5 text-slate-500">
                  {aiResult.isProductValid
                    ? aiResult.rationale
                    : 'Please refine your prompt with meaningful product pricing context (e.g. competitor prices, sourcing costs, target margin).'}
                </p>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      if (!aiResult.isProductValid) {
                        handleEditProductDetails()
                      } else if (aiResult.categoryExists) {
                        handleAcceptAi()
                      } else {
                        handleAddSuggestedCategory()
                      }
                    }}
                    className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${
                      !aiResult.isProductValid
                        ? 'bg-slate-700 hover:bg-slate-800'
                        : aiResult.categoryExists
                        ? 'bg-violet-600 hover:bg-violet-700'
                        : 'bg-amber-600 hover:bg-amber-700'
                    }`}
                  >
                    {!aiResult.isProductValid
                      ? (aiResult.message?.toLowerCase().includes('pricing') ? 'Edit pricing instructions' : 'Edit product details')
                      : aiResult.categoryExists
                      ? '✓ Accept Suggestion'
                      : `Add ${aiResult.suggestedCategory} category`}
                  </button>

                  <button
                    type="button"
                    onClick={handleRejectAi}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            )}

            {aiError && (
              <div className="mt-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-600">
                {aiError}
              </div>
            )}

            {/* Accepted */}
            {pricingMode === 'ACCEPTED' && (
              <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-emerald-600">
                    AI Suggestion Accepted
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {category} — ₹{price}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setPricingMode(null)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  Change
                </button>
              </div>
            )}

            {/* Manual */}
            {pricingMode === 'MANUAL' && (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Manual Entry
                    </p>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Enter your own category and price.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPricingMode(null)}
                    className="text-xs font-medium text-violet-600 hover:underline"
                  >
                    Back
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <label
                      htmlFor="product-category"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Category
                      <span className="ml-1 text-violet-600">*</span>
                    </label>

                    <select
                      id="product-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="product-price"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Price (₹)
                      <span className="ml-1 text-violet-600">*</span>
                    </label>

                    <input
                      id="product-price"
                      type="number"
                      min="1"
                      required
                      placeholder="₹0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                    />
                  </div>

                </div>
              </div>
            )}
          </div>

          {/* Inventory & Stock */}
          <div className="border-t border-slate-100 pt-5">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Inventory & Stock
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Track available units and set alerts for low stock.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="product-stock"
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
                    id="product-stock"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 text-center outline-none focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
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
                  htmlFor="product-low-stock"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Low Stock Threshold
                </label>
                <input
                  id="product-low-stock"
                  type="number"
                  min="0"
                  placeholder="3"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Alerts when inventory is at or below this number.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  <span>Adding...</span>
                </>
              ) : (
                'Add Product'
              )}
            </button>

          </div>
        </form>
      </div>
    </div>
  )
}