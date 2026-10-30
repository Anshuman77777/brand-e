import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  bulkCreateProducts,
  createProduct,
  createProductCategory,
  deleteProduct,
  deleteProductCategory,
  exportProductsToCSV,
  getCachedCatalogue,
  getFriendlyErrorMessage,
  getProductCatalogue,
  generateProductEmbedding,
  updateProduct,
  updateProductStock,
} from '../services/productService'
import CategoryCard from '../components/catalogue/CategoryCard'
import CategoryCardSkeleton from '../components/catalogue/CategoryCardSkeleton'
import CategoryViewModal from '../components/catalogue/CategoryViewModal'
import ProductDetailModal from '../components/catalogue/ProductDetailModal'
import AddProductModal from '../components/catalogue/AddProductModal'
import EditProductModal from '../components/catalogue/EditProductModal'
import AddCategoryModal from '../components/catalogue/AddCategoryModal'
import ProductCard from '../components/catalogue/ProductCard'
import BulkImportModal from '../components/catalogue/BulkImportModal'
import DropdownSelect from '../components/ui/DropdownSelect'

export default function ProductCataloguePage() {
  const { session } = useAuth()
  const userId = session?.user?.id
  const cached = getCachedCatalogue()
  const [products, setProducts] = useState(cached?.products || [])
  const [categories, setCategories] = useState((cached?.categories || []).map((category) => category.name))
  const [categoryRecords, setCategoryRecords] = useState(cached?.categories || [])
  const [isLoading, setIsLoading] = useState(!cached)
  const [error, setError] = useState('')

  // Search, Filter, Sort & View Mode States
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [stockFilter, setStockFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('NEWEST')
  const [viewMode, setViewMode] = useState('CATEGORIES') // 'CATEGORIES' | 'PRODUCTS'

  const [activeCategoryModal, setActiveCategoryModal] = useState(null)
  const [activeDetailProduct, setActiveDetailProduct] = useState(null)
  const [returnToCategory, setReturnToCategory] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false)
  const [isBulkImportModalOpen, setIsBulkImportModalOpen] = useState(false)
  const [suggestedCategoryName, setSuggestedCategoryName] = useState('')
  const [activeEditProduct, setActiveEditProduct] = useState(null)

  const [toastMsg, setToastMsg] = useState('')

  const loadCatalogue = async (forceRefresh = false) => {
    if (!userId) return

    if (!getCachedCatalogue() || forceRefresh) {
      setIsLoading(true)
    }
    setError('')

    const { data, error: loadError } = await getProductCatalogue({ forceRefresh })

    if (loadError) {
      setError(getFriendlyErrorMessage(loadError, 'Unable to load product catalogue. Please try again.'))
    } else if (data) {
      setCategoryRecords(data.categories || [])
      setCategories((data.categories || []).map((category) => category.name))
      setProducts(data.products || [])
    }

    setIsLoading(false)
  }

  useEffect(() => {
    loadCatalogue()
  }, [userId])

  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

  // Add Category
  const handleAddCategory = async (newCategoryName) => {
    if (
      categories.some(
        (c) => c.toLowerCase() === newCategoryName.toLowerCase()
      )
    ) {
      showToast(`Category "${newCategoryName}" already exists!`)
      return
    }

    if (!userId) return

    const { data, error: createError } = await createProductCategory(newCategoryName)

    if (createError) {
      setError(getFriendlyErrorMessage(createError, 'Category could not be added. Please try again.'))
      return
    }

    setCategories((prev) => [...prev, data.name])
    setCategoryRecords((prev) => [...prev, data])
    showToast(`Added new category "${data.name}"!`)
    return data
  }

  const handleMissingCategory = (categoryName) => {
    setSuggestedCategoryName(categoryName)
    setIsAddModalOpen(false)
    setIsAddCategoryModalOpen(true)
  }

  const handleDeleteCategory = async (categoryName) => {
    const category = categoryRecords.find((item) => item.name === categoryName)
    if (!category) return

    // Optimistic instant UI update
    const prevCategories = categories
    const prevCategoryRecords = categoryRecords
    const prevProducts = products

    setCategories((prev) => prev.filter((name) => name !== categoryName))
    setCategoryRecords((prev) => prev.filter((item) => item.id !== category.id))
    setProducts((prev) => prev.filter((p) => p.categoryId !== category.id && p.category !== categoryName))
    setActiveCategoryModal(null)
    showToast(`Deleted "${categoryName}" category.`)

    const { error: deleteError } = await deleteProductCategory(category.id)
    if (deleteError) {
      // Rollback on failure
      setCategories(prevCategories)
      setCategoryRecords(prevCategoryRecords)
      setProducts(prevProducts)
      showToast('Category could not be deleted. Please try again in a few minutes.')
    }
  }

  // Add Product
  const handleAddProduct = async (newProduct) => {
    if (!userId) return false
    setError('')

    const categoryId = await findCategoryId(newProduct.category)
    if (!categoryId) {
      showToast('Product was not added. Select a valid category.')
      return false
    }

    const { data, error: createError } = await createProduct(userId, {
      ...newProduct,
      categoryId,
    })

    if (createError) {
      setError('')
      showToast('Product was not added. Please try again in a few minutes.')
      console.error('Product creation failed', createError)
      return false
    }

    setProducts((prev) => [data, ...prev])
    generateProductEmbedding(data.id).catch((embeddingError) => {
      console.error('Product embedding generation failed', embeddingError)
    })
    showToast(`Added "${data.name}" to ${data.category}!`)
    return true
  }

  // Export CSV
  const handleExportCSV = () => {
    if (products.length === 0) {
      showToast('No products to export!')
      return
    }
    const listToExport = filteredProducts.length > 0 ? filteredProducts : products
    exportProductsToCSV(listToExport, `brand-e-catalogue-${new Date().toISOString().split('T')[0]}.csv`)
    showToast(`Exported ${listToExport.length} products to CSV!`)
  }

  // Bulk Import
  const handleBulkImport = async (validRows, createdCategoryMap = {}) => {
    if (!userId || validRows.length === 0) return false

    // Fetch latest category records if new categories were created
    let allCategories = [...categoryRecords]
    if (Object.keys(createdCategoryMap).length > 0) {
      const refreshed = await getProductCatalogue({ forceRefresh: true })
      if (refreshed?.data?.categories) {
        allCategories = refreshed.data.categories
        setCategoryRecords(allCategories)
        setCategories(allCategories.map((c) => c.name))
      }
    }

    const categoryNameToId = {}
    allCategories.forEach((c) => {
      categoryNameToId[c.name.toLowerCase().trim()] = c.id
    })

    const preparedProducts = []
    for (const row of validRows) {
      const categoryId = categoryNameToId[row.category.toLowerCase().trim()] || createdCategoryMap[row.category.toLowerCase().trim()] || allCategories[0]?.id
      if (categoryId) {
        preparedProducts.push({
          ...row,
          categoryId,
        })
      }
    }

    if (preparedProducts.length === 0) {
      showToast('Could not map products to valid categories.')
      return false
    }

    const { data, error: bulkError } = await bulkCreateProducts(preparedProducts)
    if (bulkError) {
      showToast('Bulk import failed. Please try again.')
      return false
    }

    setProducts((prev) => [...(data || []), ...prev])
    showToast(`Successfully imported ${data?.length || preparedProducts.length} products!`)

    // Generate embeddings in background
    if (Array.isArray(data)) {
      data.forEach((p) => {
        generateProductEmbedding(p.id).catch((err) => console.error('Bulk embedding error:', err))
      })
    }

    return true
  }

  // Update Product
  const findCategoryId = async (categoryName) => {
    const category = categoryRecords.find((item) => item.name === categoryName)
    return category?.id || null
  }

  const handleUpdateProduct = async (updatedFields) => {
    if (!activeEditProduct) return false

    const categoryId = await findCategoryId(updatedFields.category)
    if (!categoryId) {
      setError(`Category "${updatedFields.category}" was not found.`)
      return false
    }

    const { data, error: updateError } = await updateProduct(
      activeEditProduct.id,
      userId,
      { ...updatedFields, categoryId }
    )

    if (updateError) {
      setError('')
      showToast('Product was not updated. Please try again in a few minutes.')
      return false
    }

    setProducts((prev) => prev.map((product) => (
      product.id === data.id ? data : product
    )))

    generateProductEmbedding(data.id).catch((embeddingError) => {
      console.error('Product embedding generation failed', embeddingError)
    })

    if (
      activeDetailProduct &&
      activeDetailProduct.id === activeEditProduct.id
    ) {
      setActiveDetailProduct(data)
    }

    setActiveEditProduct(null)
    showToast('Product updated successfully!')
    return true
  }

  // Update Product Stock
  const handleUpdateStock = async (productId, newStockQuantity) => {
    if (!userId) return false

    const { data, error: updateError } = await updateProductStock(productId, newStockQuantity)

    if (updateError) {
      showToast('Stock could not be updated. Please try again.')
      return false
    }

    setProducts((prev) => prev.map((product) => (
      product.id === data.id ? data : product
    )))

    if (
      activeDetailProduct &&
      activeDetailProduct.id === productId
    ) {
      setActiveDetailProduct(data)
    }

    showToast(`Stock updated to ${data.stockQuantity} units!`)
    return true
  }

  // Delete Product
  const handleDeleteProduct = async (productId) => {
    const target = products.find((p) => p.id === productId)
    const prevProducts = products

    // Optimistic instant UI update
    setProducts((prev) => prev.filter((p) => p.id !== productId))
    setActiveDetailProduct(null)
    if (target) {
      showToast(`Deleted "${target.name}".`)
    }

    const { error: deleteError } = await deleteProduct(productId)
    if (deleteError) {
      // Rollback on failure
      setProducts(prevProducts)
      setError(getFriendlyErrorMessage(deleteError, 'Product could not be deleted. Please try again.'))
    }
  }

  // Filter and Sort Products
  const filteredProducts = useMemo(() => {
    let list = [...products]

    // 1. Text Search across product name, description, and category
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter((p) =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      )
    }

    // 2. Selected Category Filter
    if (selectedCategory !== 'ALL') {
      list = list.filter((p) => p.category === selectedCategory)
    }

    // 3. Stock Level Filter
    if (stockFilter === 'IN_STOCK') {
      list = list.filter((p) => (p.stockQuantity ?? 0) > 0)
    } else if (stockFilter === 'LOW_STOCK') {
      list = list.filter((p) => (p.stockQuantity ?? 0) > 0 && (p.stockQuantity ?? 0) <= (p.lowStockThreshold || 3))
    } else if (stockFilter === 'OUT_OF_STOCK') {
      list = list.filter((p) => (p.stockQuantity ?? 0) <= 0)
    }

    // 4. Sorting
    list.sort((a, b) => {
      if (sortBy === 'PRICE_ASC') return a.price - b.price
      if (sortBy === 'PRICE_DESC') return b.price - a.price
      if (sortBy === 'NAME_ASC') return a.name.localeCompare(b.name)
      if (sortBy === 'STOCK_ASC') return (a.stockQuantity ?? 0) - (b.stockQuantity ?? 0)
      if (sortBy === 'STOCK_DESC') return (b.stockQuantity ?? 0) - (a.stockQuantity ?? 0)
      return 0
    })

    return list
  }, [products, searchQuery, selectedCategory, stockFilter, sortBy])

  // Group products by category for Category View
  const categoryGroupedProducts = useMemo(() => {
    const map = {}

    // Populate from filtered products
    filteredProducts.forEach((p) => {
      if (!map[p.category]) map[p.category] = []
      map[p.category].push(p)
    })

    // If no search/stock filter is active, also ensure empty categories are included
    if (!searchQuery.trim() && stockFilter === 'ALL') {
      categories.forEach((cat) => {
        if (selectedCategory === 'ALL' || selectedCategory === cat) {
          if (!map[cat]) map[cat] = []
        }
      })
    }

    return map
  }, [filteredProducts, categories, searchQuery, selectedCategory, stockFilter])

  const inStockCount = useMemo(() => products.filter((p) => (p.stockQuantity ?? 0) > 0).length, [products])
  const lowStockCount = useMemo(() => products.filter((p) => (p.stockQuantity ?? 0) > 0 && (p.stockQuantity ?? 0) <= (p.lowStockThreshold || 3)).length, [products])
  const outOfStockCount = useMemo(() => products.filter((p) => (p.stockQuantity ?? 0) <= 0).length, [products])

  const hasActiveFilters = searchQuery.trim() !== '' || selectedCategory !== 'ALL' || stockFilter !== 'ALL' || sortBy !== 'NEWEST'

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('ALL')
    setStockFilter('ALL')
    setSortBy('NEWEST')
  }

  return (
    <div className="page-catalogue mx-auto max-w-7xl space-y-6 pb-12">

      {/* ================= TOAST ================= */}
      {toastMsg && (
        <div className="fixed right-5 top-5 z-[100]">
          <div className="toast-glass flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              ✓
            </span>

            <span>{toastMsg}</span>
          </div>
        </div>
      )}

      {/* ================= PAGE HEADER ================= */}
      <header className="hero-glass px-6 py-6 sm:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-teal)]">
          Brand inventory
        </p>

        <h1 className="mt-1.5 text-[24px] font-bold leading-tight tracking-[-0.03em] text-slate-900 sm:text-[28px]">
          Product Catalogue
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Organize your products into categories and manage your
          catalogue from one place.
        </p>
      </header>

      {error && categories.length > 0 && (
        <div className="flex items-center justify-between gap-3 glass-panel rounded-2xl !border-amber-200/60 px-4 py-3 text-sm text-amber-800">
          <div className="flex items-center gap-2.5">
            <svg className="h-5 w-5 shrink-0 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadCatalogue(true)}
              className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-200"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setError('')}
              className="text-xs text-amber-600 hover:text-amber-800"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ================= CONTROLS ================= */}
      <div className="space-y-3 stat-tile p-4 sm:p-5">

        {/* Top Controls: Search, Selectors, View Toggle & Actions */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

          {/* Search Bar */}
          <div className="relative flex-1 lg:max-w-md">
            <svg
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>

            <input
              type="text"
              placeholder="Search by name, description, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-glass !pl-10"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 transition hover:text-slate-700"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter & Sort Selectors */}
          <div className="flex flex-wrap items-center gap-2">

            {/* Category Dropdown */}
            <DropdownSelect
              ariaLabel="Filter by category"
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={[
                { value: 'ALL', label: 'All Categories' },
                ...categories.map((cat) => ({ value: cat, label: cat })),
              ]}
              className="glass-panel-subtle rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-100"
            />

            {/* Sort Dropdown */}
            <DropdownSelect
              ariaLabel="Sort products"
              value={sortBy}
              onChange={setSortBy}
              options={[
                { value: 'NEWEST', label: 'Sort: Newest' },
                { value: 'PRICE_ASC', label: 'Price: Low to High' },
                { value: 'PRICE_DESC', label: 'Price: High to Low' },
                { value: 'NAME_ASC', label: 'Name: A to Z' },
                { value: 'STOCK_ASC', label: 'Stock: Low to High' },
                { value: 'STOCK_DESC', label: 'Stock: High to Low' },
              ]}
              className="glass-panel-subtle rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-100"
            />

            {/* View Mode Toggle */}
            <div className="tabs-glass !p-1">
              <button
                type="button"
                onClick={() => setViewMode('CATEGORIES')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'CATEGORIES'
                    ? 'active !text-teal-700'
                    : ''
                }`}
                title="Category Grouped View"
              >
                🗂️ Categories
              </button>
              <button
                type="button"
                onClick={() => setViewMode('PRODUCTS')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'PRODUCTS'
                    ? 'active !text-teal-700'
                    : ''
                }`}
                title="Flat All-Products Grid"
              >
                📦 Products ({filteredProducts.length})
              </button>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCSV}
                title="Export catalogue products to CSV"
                className="flex items-center gap-1.5 rounded-xl glass-panel px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-white/65 hover:bg-white/55"
              >
                <span>📥</span>
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBulkImportModalOpen(true)}
                title="Bulk import products from CSV"
                className="flex items-center gap-1.5 rounded-xl border border-teal-200/50 bg-teal-50/50 px-3 py-2.5 text-xs font-semibold text-teal-700 backdrop-blur-md transition hover:border-teal-300/60 hover:bg-teal-50/80"
              >
                <span>📤</span>
                <span>Import CSV</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddCategoryModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl glass-panel px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-white/75 hover:bg-white/55 hover:text-teal-700"
              >
                <span>＋</span> Category
              </button>

              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 btn-glass-primary btn-sm"
              >
                <span>＋</span> Product
              </button>
            </div>

          </div>
        </div>

        {/* Quick Stock Filters & Filter State Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/50 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-400">Stock:</span>

            <button
              type="button"
              onClick={() => setStockFilter('ALL')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                stockFilter === 'ALL'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white/45 text-slate-600 hover:bg-white/70 backdrop-blur-md'
              }`}
            >
              All ({products.length})
            </button>

            <button
              type="button"
              onClick={() => setStockFilter('IN_STOCK')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                stockFilter === 'IN_STOCK'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              In Stock ({inStockCount})
            </button>

            <button
              type="button"
              onClick={() => setStockFilter('LOW_STOCK')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                stockFilter === 'LOW_STOCK'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              Low Stock ({lowStockCount})
            </button>

            <button
              type="button"
              onClick={() => setStockFilter('OUT_OF_STOCK')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                stockFilter === 'OUT_OF_STOCK'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'bg-red-50 text-red-700 hover:bg-red-100'
              }`}
            >
              Out of Stock ({outOfStockCount})
            </button>
          </div>

          {/* Active Filter Clear Tag */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">
                Found {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg bg-white/55 px-2 py-1 text-xs font-semibold text-slate-600 backdrop-blur-md hover:bg-white/80"
              >
                Reset filters ✕
              </button>
            </div>
          )}
        </div>

      </div>

      {/* ================= CATEGORY SUMMARY ================= */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

        <div className="stat-tile p-4">
          <p className="text-xs font-medium text-slate-500">
            Categories
          </p>

          {isLoading ? (
            <div className="mt-2 h-7 w-12 skeleton-shimmer rounded-md bg-white/55 backdrop-blur-md" />
          ) : (
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {categories.length}
            </p>
          )}
        </div>

        <div className="stat-tile p-4">
          <p className="text-xs font-medium text-slate-500">
            Products
          </p>

          {isLoading ? (
            <div className="mt-2 h-7 w-12 skeleton-shimmer rounded-md bg-white/55 backdrop-blur-md" />
          ) : (
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {products.length}
            </p>
          )}
        </div>

        <div className="stat-tile p-4">
          <p className="text-xs font-medium text-slate-500">
            Low / Out of Stock
          </p>

          {isLoading ? (
            <div className="mt-2 h-7 w-12 skeleton-shimmer rounded-md bg-white/55 backdrop-blur-md" />
          ) : (
            <div className="mt-1 flex items-center gap-2">
              <p className="text-2xl font-bold text-slate-900">
                {products.filter((p) => (p.stockQuantity ?? 0) <= (p.lowStockThreshold || 3)).length}
              </p>
              {products.some((p) => (p.stockQuantity ?? 0) <= 0) ? (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                  {products.filter((p) => (p.stockQuantity ?? 0) <= 0).length} out
                </span>
              ) : products.some((p) => (p.stockQuantity ?? 0) <= (p.lowStockThreshold || 3)) ? (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  Needs restock
                </span>
              ) : (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Healthy
                </span>
              )}
            </div>
          )}
        </div>

        <div className="stat-tile p-4">
          <p className="text-xs font-medium text-slate-500">
            Catalogue Status
          </p>

          {isLoading ? (
            <div className="mt-2 h-7 w-16 skeleton-shimmer rounded-md bg-white/55 backdrop-blur-md" />
          ) : error && categories.length === 0 ? (
            <div className="mt-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-sm font-semibold text-amber-600">
                Unavailable
              </span>
            </div>
          ) : (
            <div className="mt-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-sm font-semibold text-emerald-600">
                Active
              </span>
            </div>
          )}
        </div>

      </div>

      {/* ================= CATALOGUE DISPLAY (CATEGORY VIEW VS PRODUCTS VIEW) ================= */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((key) => (
            <CategoryCardSkeleton key={key} />
          ))}
        </div>
      ) : error && categories.length === 0 ? (
        <div className="rounded-3xl border border-amber-200/50 bg-white/45 px-6 py-14 text-center shadow-sm backdrop-blur-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <svg
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-900">
            Unable to load catalogue
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            {error}
          </p>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => loadCatalogue(true)}
              className="flex items-center gap-2 btn-glass-primary hover:shadow"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M1 4v6h6" />
                <path d="M23 20v-6h-6" />
                <path d="M20.49 9A9 9 0 005.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 013.51 15" />
              </svg>
              Try Again
            </button>
          </div>
        </div>
      ) : categories.length === 0 ? (
        <div className="glass-panel rounded-[28px] border-dashed px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M4 19V5" />
              <path d="M4 19h16" />
              <path d="M8 16v-4" />
              <path d="M12 16V8" />
              <path d="M16 16v-6" />
            </svg>
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-900">
            No products or categories yet
          </h3>

          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Organize your products into categories and build your brand catalogue.
          </p>

          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsAddCategoryModalOpen(true)}
              className="rounded-xl glass-panel px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-white/75 hover:bg-white/55 hover:text-teal-700"
            >
              ＋ Add Category
            </button>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="btn-glass-primary"
            >
              ＋ Add Product
            </button>
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="glass-panel rounded-[28px] border-dashed px-6 py-14 text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/50 text-slate-400 backdrop-blur-md">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-900">
            No products match your criteria
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {searchQuery ? `No results found for "${searchQuery}".` : 'Try changing or clearing your active filters.'}
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl border border-teal-200/50 bg-teal-50/50 px-4 py-2 text-sm font-semibold text-teal-700 backdrop-blur-md transition hover:border-teal-300/60 hover:bg-teal-50/80"
          >
            Clear all filters
          </button>

        </div>
      ) : viewMode === 'PRODUCTS' ? (
        /* Flat Product Grid View */
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onClick={(p) => setActiveDetailProduct(p)}
              onEdit={(p) => setActiveEditProduct(p)}
            />
          ))}
        </div>
      ) : (
        /* Category Grouped View */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Object.entries(categoryGroupedProducts).map(
            ([catName, catProds]) => (
              <CategoryCard
                key={catName}
                categoryName={catName}
                products={catProds}
                onClickViewAll={(cat) =>
                  setActiveCategoryModal(cat)
                }
              />
            )
          )}
        </div>
      )}

      {/* ================= MODALS ================= */}

      {activeCategoryModal && (
        <CategoryViewModal
          categoryName={activeCategoryModal}
          products={products.filter(
            (p) => p.category === activeCategoryModal
          )}
          onClose={() => setActiveCategoryModal(null)}
          onDeleteCategory={handleDeleteCategory}
          onProductClick={(prod) => {
            setActiveCategoryModal(null)
            setActiveDetailProduct(prod)
            setReturnToCategory(activeCategoryModal)
          }}
        />
      )}

      {activeDetailProduct && (
        <ProductDetailModal
          product={activeDetailProduct}
          onClose={() => {
            setActiveDetailProduct(null)
            setReturnToCategory(null)
          }}
          onBack={() => {
            setActiveDetailProduct(null)
            setActiveCategoryModal(returnToCategory)
          }}
          onEdit={(prod) => {
            setActiveDetailProduct(null)
            setActiveEditProduct(prod)
          }}
          onDelete={handleDeleteProduct}
          onUpdateStock={handleUpdateStock}
        />
      )}

      <AddCategoryModal
        key={suggestedCategoryName || 'new-category'}
        isOpen={isAddCategoryModalOpen}
        onClose={() => {
          setIsAddCategoryModalOpen(false)
          setSuggestedCategoryName('')
        }}
        onAddCategory={handleAddCategory}
        initialName={suggestedCategoryName}
      />

      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddProduct={handleAddProduct}
        categories={categories}
        existingProducts={products}
        onMissingCategory={handleMissingCategory}
      />

      {activeEditProduct && (
        <EditProductModal
          product={activeEditProduct}
          isOpen={!!activeEditProduct}
          onClose={() => setActiveEditProduct(null)}
          onSave={handleUpdateProduct}
          categories={categories}
        />
      )}

      <BulkImportModal
        isOpen={isBulkImportModalOpen}
        onClose={() => setIsBulkImportModalOpen(false)}
        categories={categories}
        onAddCategory={handleAddCategory}
        onBulkImport={handleBulkImport}
      />

    </div>
  )
}