import { useEffect, useState } from 'react'
import { downloadSampleCSVTemplate, normalizeProductImageUrl } from '../../services/productService'

/**
 * Robust RFC 4180 CSV line parser supporting quoted cells and commas within quotes
 */
function parseCSV(text) {
  const lines = []
  let currentRow = []
  let currentCell = ''
  let insideQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    const nextChar = text[i + 1]

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentCell += '"'
        i++
      } else {
        insideQuotes = !insideQuotes
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentCell.trim())
      currentCell = ''
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++
      }
      currentRow.push(currentCell.trim())
      if (currentRow.some((c) => c !== '')) {
        lines.push(currentRow)
      }
      currentRow = []
      currentCell = ''
    } else {
      currentCell += char
    }
  }

  if (currentCell || currentRow.length > 0) {
    currentRow.push(currentCell.trim())
    if (currentRow.some((c) => c !== '')) {
      lines.push(currentRow)
    }
  }

  return lines
}

/**
 * Helper to suggest a matching existing category based on name or common synonyms
 */
function findBestMatchingCategory(csvCategoryName, existingCategories = []) {
  if (!csvCategoryName || !existingCategories?.length) return '__CREATE_NEW__'

  const categoryNames = existingCategories
    .map((c) => (typeof c === 'string' ? c : c?.name || ''))
    .filter(Boolean)

  if (!categoryNames.length) return '__CREATE_NEW__'

  const norm = csvCategoryName.toLowerCase().trim()
  const cleanNorm = norm.replace(/[^a-z0-9]/g, '')
  
  // 1. Direct exact or alphanumeric-normalized match (e.g., "Skin Care" -> "Skincare")
  const exact = categoryNames.find((name) => {
    const cNorm = name.toLowerCase().trim()
    return cNorm === norm || cNorm.replace(/[^a-z0-9]/g, '') === cleanNorm
  })
  if (exact) return exact

  // 2. Comprehensive synonyms & semantic category groups
  const synonymGroups = [
    // Makeup / Cosmetics / Beauty / Lip / Eye
    [
      'makeup', 'cosmetic', 'cosmetics', 'beauty', 'glam', 'lipstick', 'lipsticks',
      'lip', 'lips', 'eyeliner', 'mascara', 'eyeshadow', 'eye', 'eyes', 'blush',
      'foundation', 'highlighter', 'powder', 'concealer', 'tint', 'stain', 'gloss'
    ],
    // Skincare / Derma / Face care
    [
      'skincare', 'skin', 'derma', 'dermatology', 'face', 'facial', 'cleanser',
      'toner', 'serum', 'moisturizer', 'lotion', 'cream', 'sunscreen', 'sun',
      'spf', 'cica', 'bha', 'aha', 'barrier', 'mask', 'exfoliant'
    ],
    // Haircare
    ['hair', 'haircare', 'shampoo', 'conditioner', 'scalp', 'oil'],
    // Fragrances
    ['fragrance', 'fragrances', 'perfume', 'perfumes', 'scent', 'scents', 'cologne', 'mist', 'attar', 'oud'],
    // Body care / Bath
    ['body', 'bodycare', 'bath', 'scrub', 'shower', 'wash', 'soap'],
    // Clothes / Apparel
    [
      'cloth', 'clothes', 'clothing', 'apparel', 'apparels', 'garment', 'garments',
      'wear', 'fashion', 'outfit', 'attire', 'dresses', 'dress', 'shirt', 'shirts',
      'tshirt', 'tshirts', 'pants', 'trousers', 'denim', 'jacket', 'hoodie'
    ],
    // Jewelry / Accessories
    [
      'jewel', 'jewelry', 'jewellery', 'ornament', 'ornaments', 'accessories',
      'accessory', 'necklace', 'ring', 'earring', 'earrings', 'bracelet', 'chain'
    ],
    // Electronics
    ['electronic', 'electronics', 'gadget', 'gadgets', 'tech', 'device', 'devices', 'hardware', 'audio', 'earbuds', 'charger', 'cable'],
    // Footwear
    ['footwear', 'shoes', 'sneakers', 'sandals', 'heels', 'boots'],
    // Food / Nutrition
    ['food', 'snack', 'snacks', 'grocery', 'groceries', 'beverage', 'drinks', 'organic'],
  ]

  for (const group of synonymGroups) {
    const csvMatchesGroup = group.some((word) => norm.includes(word) || cleanNorm.includes(word))
    if (csvMatchesGroup) {
      const match = categoryNames.find((name) => {
        const catNorm = name.toLowerCase().trim()
        const catClean = catNorm.replace(/[^a-z0-9]/g, '')
        return group.some((word) => catNorm.includes(word) || catClean.includes(word))
      })
      if (match) return match
    }
  }

  // 3. Substring match
  const subMatch = categoryNames.find((name) => {
    const catNorm = name.toLowerCase().trim()
    return norm.includes(catNorm) || catNorm.includes(norm)
  })
  if (subMatch) return subMatch

  return '__CREATE_NEW__'
}

export default function BulkImportModal({
  isOpen,
  onClose,
  categories = [],
  onBulkImport,
  onAddCategory,
}) {
  const [file, setFile] = useState(null)
  const [parsedRows, setParsedRows] = useState([])
  const [categoryMappings, setCategoryMappings] = useState({}) // { [rawCsvCategory]: targetCategoryName | '__CREATE_NEW__' }
  const [isProcessing, setIsProcessing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isDragging, setIsDragging] = useState(false)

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
    setFile(null)
    setParsedRows([])
    setCategoryMappings({})
    setIsProcessing(false)
    setIsSubmitting(false)
    setIsDragging(false)
    setErrorMessage('')
    onClose()
  }

  const handleFile = (selectedFile) => {
    if (!selectedFile) return
    if (!selectedFile.name.endsWith('.csv') && selectedFile.type !== 'text/csv') {
      setErrorMessage('Please upload a valid .csv file.')
      return
    }

    setFile(selectedFile)
    setErrorMessage('')
    setIsProcessing(true)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target?.result
        if (typeof text !== 'string') throw new Error('Could not read file text')

        const matrix = parseCSV(text)
        if (matrix.length < 2) {
          throw new Error('The CSV file appears to be empty or missing data rows.')
        }

        const rawHeaders = matrix[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''))
        const findIndex = (keywords) => rawHeaders.findIndex((h) => keywords.some((k) => h.includes(k)))

        const nameIdx = findIndex(['name', 'title', 'item'])
        const catIdx = findIndex(['cat', 'group', 'collection'])
        const priceIdx = findIndex(['price', 'mrp', 'cost', 'rate', 'inr'])
        const stockIdx = findIndex(['stock', 'qty', 'quantity', 'count', 'units'])
        const thresholdIdx = findIndex(['threshold', 'alert', 'lowstock', 'min'])
        const descIdx = findIndex(['desc', 'detail', 'info', 'summary'])
        const imageIdx = findIndex(['image', 'img', 'url', 'photo', 'picture'])

        if (nameIdx === -1) {
          throw new Error('CSV must contain a "Name" or "Product Name" column.')
        }

        const initialMappings = {}
        const rawCsvCategoriesFound = new Set()

        const rows = matrix.slice(1).map((cols, idx) => {
          const rawName = (nameIdx !== -1 ? cols[nameIdx] : '') || ''
          const rawCat = (catIdx !== -1 ? cols[catIdx] : '') || (categories[0] || 'General')
          const rawPrice = priceIdx !== -1 ? cols[priceIdx] : ''
          const rawStock = stockIdx !== -1 ? cols[stockIdx] : '0'
          const rawThreshold = thresholdIdx !== -1 ? cols[thresholdIdx] : '3'
          const rawDesc = (descIdx !== -1 ? cols[descIdx] : '') || ''
          const rawImg = (imageIdx !== -1 ? cols[imageIdx] : '') || ''

          const name = rawName.trim()
          const rawCategory = rawCat.trim() || 'General'
          const price = parseFloat(rawPrice.replace(/[^0-9.]/g, ''))
          const stockQuantity = Math.max(0, parseInt(rawStock.replace(/[^0-9]/g, ''), 10) || 0)
          const lowStockThreshold = Math.max(0, parseInt(rawThreshold.replace(/[^0-9]/g, ''), 10) || 3)
          const description = rawDesc.trim()
          const imageUrl = normalizeProductImageUrl(rawImg)

          rawCsvCategoriesFound.add(rawCategory)

          const errors = []
          if (!name) errors.push('Missing product name')
          if (isNaN(price) || price <= 0) errors.push('Invalid price (must be > 0)')

          return {
            id: `row-${idx}`,
            name,
            rawCategory,
            price: isNaN(price) ? 0 : price,
            stockQuantity,
            lowStockThreshold,
            description,
            imageUrl,
            isValid: errors.length === 0,
            errors,
          }
        })

        // Build default smart mappings for all unique CSV categories
        const uniqueCsvCategories = Array.from(rawCsvCategoriesFound)
        uniqueCsvCategories.forEach((cat) => {
          initialMappings[cat] = findBestMatchingCategory(cat, categories)
        })

        setCategoryMappings(initialMappings)
        setParsedRows(rows)
      } catch (err) {
        setErrorMessage(err.message || 'Failed to parse CSV file.')
        setParsedRows([])
      } finally {
        setIsProcessing(false)
      }
    }
    reader.onerror = () => {
      setErrorMessage('Failed to read the file. Please try again.')
      setIsProcessing(false)
    }
    reader.readAsText(selectedFile)
  }

  // Get resolved category for a raw CSV category
  const getResolvedCategory = (rawCat) => {
    const target = categoryMappings[rawCat]
    if (!target || target === '__CREATE_NEW__') return rawCat
    return target
  }

  // Prepare active rows with resolved categories
  const activeRows = parsedRows.map((r) => ({
    ...r,
    category: getResolvedCategory(r.rawCategory),
    isMapped: categoryMappings[r.rawCategory] && categoryMappings[r.rawCategory] !== '__CREATE_NEW__' && categoryMappings[r.rawCategory] !== r.rawCategory,
    isNewCategory: !categoryMappings[r.rawCategory] || categoryMappings[r.rawCategory] === '__CREATE_NEW__',
  }))

  const validRows = activeRows.filter((r) => r.isValid)
  const invalidRows = activeRows.filter((r) => !r.isValid)
  const uniqueCsvCategories = Object.keys(categoryMappings)
  const categoriesToCreate = uniqueCsvCategories.filter((cat) => categoryMappings[cat] === '__CREATE_NEW__')

  const handleSubmit = async () => {
    if (validRows.length === 0 || isSubmitting) return
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      // 1. Auto-create only categories explicitly marked as __CREATE_NEW__
      const createdCategoryMap = {}
      if (categoriesToCreate.length > 0 && onAddCategory) {
        for (const catName of categoriesToCreate) {
          const result = await onAddCategory(catName)
          if (result?.id) {
            createdCategoryMap[catName.toLowerCase().trim()] = result.id
          }
        }
      }

      // 2. Perform bulk import with resolved category names
      const success = await onBulkImport(validRows, createdCategoryMap)
      if (success) {
        handleClose()
      }
    } catch (err) {
      setErrorMessage(err.message || 'Bulk import failed. Please check your data and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          handleClose()
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Bulk Import Products
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Upload a CSV file to add multiple products with inventory to your catalogue at once.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-5 overflow-y-auto p-6">

          {/* Upload Drop Zone & Template Download */}
          {!file && (
            <div className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!isDragging) setIsDragging(true)
                }}
                onDragEnter={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setIsDragging(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  // Only reset if leaving the container itself
                  if (e.currentTarget.contains(e.relatedTarget)) return
                  setIsDragging(false)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setIsDragging(false)
                  handleFile(e.dataTransfer.files?.[0])
                }}
                className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
                  isDragging
                    ? 'border-violet-500 bg-violet-100/80 ring-4 ring-violet-200/80 scale-[1.01] shadow-lg'
                    : 'border-slate-200 bg-slate-50/70 hover:border-violet-300 hover:bg-violet-50/30'
                }`}
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-200 ${
                    isDragging
                      ? 'bg-violet-600 text-white scale-110 shadow-md animate-bounce'
                      : 'bg-violet-100 text-violet-600'
                  }`}
                >
                  <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                </div>

                <p className={`mt-4 text-sm font-bold transition-colors ${isDragging ? 'text-violet-700 font-extrabold text-base' : 'text-slate-800'}`}>
                  {isDragging ? 'Drop your CSV file here!' : 'Drag and drop your product CSV file here'}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {isDragging ? 'Release the file to start importing products' : 'Supports standard comma-separated (.csv) files'}
                </p>

                <label className="mt-5 cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700">
                  Choose CSV File
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </label>
              </div>

              {/* Template Download Banner */}
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📄</span>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Need a format template?</p>
                    <p className="text-[11px] text-slate-400">Download our sample CSV template with pre-formatted headers.</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={downloadSampleCSVTemplate}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-violet-700"
                >
                  Download Template
                </button>
              </div>
            </div>
          )}

          {/* Processing Loading Indicator */}
          {isProcessing && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
              <p className="mt-3 text-xs font-medium text-slate-500">Reading & validating CSV file...</p>
            </div>
          )}

          {/* Validation Error Banner */}
          {errorMessage && (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-xs font-medium text-red-700">
              {errorMessage}
            </div>
          )}

          {/* Parsed Preview Table */}
          {file && !isProcessing && parsedRows.length > 0 && (
            <div className="space-y-4">

              {/* Summary Stats Pill Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    ✓ {validRows.length} Valid Products
                  </span>

                  {invalidRows.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                      ✕ {invalidRows.length} Errors (will be skipped)
                    </span>
                  )}

                  {categoriesToCreate.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">
                      ✦ {categoriesToCreate.length} New Categories
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFile(null)
                    setParsedRows([])
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Change File
                </button>
              </div>

              {/* Category Mapping Panel */}
              {uniqueCsvCategories.length > 0 && (
                <div className="space-y-3 rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span>🗂️</span>
                        <span>Match CSV Categories to Catalogue Categories</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Route categories in your CSV to existing categories or choose to create new ones.
                      </p>
                    </div>
                    {categoriesToCreate.length > 0 && (
                      <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold text-violet-700">
                        {categoriesToCreate.length} new will be created
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {uniqueCsvCategories.map((csvCat) => {
                      const count = parsedRows.filter((r) => r.rawCategory === csvCat).length
                      const currentTarget = categoryMappings[csvCat] || '__CREATE_NEW__'
                      const isMappedToExisting = currentTarget !== '__CREATE_NEW__'

                      return (
                        <div
                          key={csvCat}
                          className="flex items-center justify-between gap-2 rounded-xl border border-white bg-white/90 p-2.5 shadow-xs"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="truncate text-xs font-semibold text-slate-800" title={csvCat}>
                              {csvCat}
                            </span>
                            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                              {count} {count === 1 ? 'item' : 'items'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-xs text-slate-400">→</span>
                            <select
                              value={currentTarget}
                              onChange={(e) => {
                                const val = e.target.value
                                setCategoryMappings((prev) => ({
                                  ...prev,
                                  [csvCat]: val,
                                }))
                              }}
                              className={`rounded-lg border px-2 py-1 text-xs font-medium outline-none transition ${
                                isMappedToExisting
                                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 focus:border-emerald-400'
                                  : 'border-violet-200 bg-violet-50/70 text-violet-800 focus:border-violet-400'
                              }`}
                            >
                              <option value="__CREATE_NEW__">
                                ＋ Create new "{csvCat}"
                              </option>
                              <optgroup label="Existing Categories">
                                {categories.map((cat) => (
                                  <option key={cat} value={cat}>
                                    Map to "{cat}"
                                  </option>
                                ))}
                              </optgroup>
                            </select>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Preview Table */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="sticky top-0 bg-slate-100 text-[11px] font-bold uppercase text-slate-700">
                      <tr>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Product Name</th>
                        <th className="px-4 py-3">Target Category</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {activeRows.map((row) => (
                        <tr key={row.id} className={row.isValid ? 'hover:bg-slate-50/70' : 'bg-red-50/30'}>
                          <td className="px-4 py-2.5">
                            {row.isValid ? (
                              <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                Valid
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                                Error
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-slate-900">
                            {row.name || <span className="text-red-400 font-normal">[Missing]</span>}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex flex-col">
                              <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium w-fit ${
                                row.isMapped
                                  ? 'bg-emerald-100 text-emerald-800 font-semibold'
                                  : row.isNewCategory
                                  ? 'bg-violet-100 text-violet-700 font-semibold'
                                  : 'bg-slate-100 text-slate-700'
                              }`}>
                                {row.category}
                                {row.isNewCategory && ' (new)'}
                              </span>
                              {row.isMapped && (
                                <span className="text-[10px] text-slate-400 mt-0.5">
                                  from CSV: "{row.rawCategory}"
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-2.5 font-bold text-slate-800">
                            ₹{row.price}
                          </td>
                          <td className="px-4 py-2.5">
                            <span className="font-semibold text-slate-700">{row.stockQuantity}</span>
                          </td>
                          <td className="px-4 py-2.5 text-[11px] text-slate-400">
                            {row.errors.length > 0 ? (
                              <span className="font-semibold text-red-600">{row.errors.join(', ')}</span>
                            ) : (
                              <span className="truncate max-w-[12rem] block">{row.description || 'No description'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-white px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={validRows.length === 0 || isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                <span>Importing {validRows.length} Products...</span>
              </>
            ) : (
              `Import ${validRows.length} Products`
            )}
          </button>
        </div>

      </div>
    </div>
  )
}
