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
    <div className="mx-auto max-w-7xl space-y-6 pb-12">

      {/* ================= TOAST ================= */}
      {toastMsg && (
        <div className="fixed right-5 top-5 z-[100]">
          <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-xl">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              ✓
            </span>

            <span>{toastMsg}</span>
          </div>
        </div>
      )}

      {/* ================= PAGE HEADER ================= */}
      <div>
        <p className="text-sm font-medium text-violet-600">
          Brand inventory
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Product Catalogue
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Organize your products into categories and manage your
          catalogue from one place.
        </p>
      </div>

      {error && categories.length > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-800 shadow-sm">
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
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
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
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            >
              <option value="ALL">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            >
              <option value="NEWEST">Sort: Newest</option>
              <option value="PRICE_ASC">Price: Low to High</option>
              <option value="PRICE_DESC">Price: High to Low</option>
              <option value="NAME_ASC">Name: A to Z</option>
              <option value="STOCK_ASC">Stock: Low to High</option>
              <option value="STOCK_DESC">Stock: High to Low</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setViewMode('CATEGORIES')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'CATEGORIES'
                    ? 'bg-white text-violet-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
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
                    ? 'bg-white text-violet-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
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
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <span>📥</span>
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBulkImportModalOpen(true)}
                title="Bulk import products from CSV"
                className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-2.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 hover:border-violet-300"
              >
                <span>📤</span>
                <span>Import CSV</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddCategoryModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
              >
                <span>＋</span> Category
              </button>

              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow"
              >
                <span>＋</span> Product
              </button>
            </div>

          </div>
        </div>

        {/* Quick Stock Filters & Filter State Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-400">Stock:</span>

            <button
              type="button"
              onClick={() => setStockFilter('ALL')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                stockFilter === 'ALL'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
                className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
              >
                Reset filters ✕
              </button>
            </div>
          )}
        </div>

      </div>

      {/* ================= CATEGORY SUMMARY ================= */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Categories
          </p>

          {isLoading ? (
            <div className="mt-2 h-7 w-12 animate-pulse rounded-md bg-slate-200" />
          ) : (
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {categories.length}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Products
          </p>

          {isLoading ? (
            <div className="mt-2 h-7 w-12 animate-pulse rounded-md bg-slate-200" />
          ) : (
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {products.length}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Low / Out of Stock
          </p>

          {isLoading ? (
            <div className="mt-2 h-7 w-12 animate-pulse rounded-md bg-slate-200" />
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

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Catalogue Status
          </p>

          {isLoading ? (
            <div className="mt-2 h-7 w-16 animate-pulse rounded-md bg-slate-200" />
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
        <div className="rounded-3xl border border-amber-200 bg-white px-6 py-14 text-center shadow-sm">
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
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow"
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
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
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
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
            >
              ＋ Add Category
            </button>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              ＋ Add Product
            </button>
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-sm">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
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
            className="mt-4 rounded-xl bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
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