import { useMemo, useState } from 'react'
import { INITIAL_PRODUCTS } from '../services/productService'
import CategoryCard from '../components/catalogue/CategoryCard'
import CategoryViewModal from '../components/catalogue/CategoryViewModal'
import ProductDetailModal from '../components/catalogue/ProductDetailModal'
import AddProductModal from '../components/catalogue/AddProductModal'
import EditProductModal from '../components/catalogue/EditProductModal'
import AddCategoryModal from '../components/catalogue/AddCategoryModal'

export default function ProductCataloguePage() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS)

  // Categories list state
  const [categories, setCategories] = useState(['Makeup', 'Clothes', 'Jewellery', 'Electronics'])

  // Search input state matching sketch: search for Product category [🔍]
  const [searchQuery, setSearchQuery] = useState('')

  // Modal active states
  const [activeCategoryModal, setActiveCategoryModal] = useState(null)
  const [activeDetailProduct, setActiveDetailProduct] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false)
  const [activeEditProduct, setActiveEditProduct] = useState(null)

  // Toast alert
  const [toastMsg, setToastMsg] = useState('')

  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

  // Handle Add Category
  const handleAddCategory = (newCategoryName) => {
    if (categories.some((c) => c.toLowerCase() === newCategoryName.toLowerCase())) {
      showToast(`Category "${newCategoryName}" already exists!`)
      return
    }
    setCategories((prev) => [...prev, newCategoryName])
    showToast(`Added new category "${newCategoryName}"!`)
  }

  // Handle Add Product
  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev])

    // Automatically add category to list if new
    if (!categories.includes(newProduct.category)) {
      setCategories((prev) => [...prev, newProduct.category])
    }

    showToast(`Added "${newProduct.name}" to ${newProduct.category}!`)
  }

  // Handle Update Product
  const handleUpdateProduct = (updatedFields) => {
    if (!activeEditProduct) return
    setProducts((prev) =>
      prev.map((p) => (p.id === activeEditProduct.id ? { ...p, ...updatedFields } : p))
    )
    if (activeDetailProduct && activeDetailProduct.id === activeEditProduct.id) {
      setActiveDetailProduct({ ...activeDetailProduct, ...updatedFields })
    }
    setActiveEditProduct(null)
    showToast('Product updated successfully!')
  }

  // Handle Delete Product
  const handleDeleteProduct = (productId) => {
    const target = products.find((p) => p.id === productId)
    setProducts((prev) => prev.filter((p) => p.id !== productId))
    setActiveDetailProduct(null)
    if (target) {
      showToast(`Deleted "${target.name}".`)
    }
  }

  // Filter categories specifically by category search query
  const filteredCategoryNames = useMemo(() => {
    if (!searchQuery.trim()) return categories
    const q = searchQuery.toLowerCase()
    return categories.filter((cat) => cat.toLowerCase().includes(q))
  }, [categories, searchQuery])

  // Group products into filtered categories
  const categoryGroupedProducts = useMemo(() => {
    const map = {}
    filteredCategoryNames.forEach((cat) => {
      map[cat] = []
    })

    products.forEach((p) => {
      if (map[p.category]) {
        map[p.category].push(p)
      }
    })

    return map
  }, [products, filteredCategoryNames])

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="toast toast-top toast-end z-50 animate-bounce">
          <div className="alert alert-neutral text-white text-xs font-semibold shadow-lg">
            <span>✅ {toastMsg}</span>
          </div>
        </div>
      )}

      {/* Main Dashboard Header */}
      <div className="border-b border-base-200 pb-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-base-content">
          Brand E Dashboard
        </h1>
        <p className="text-xs text-base-content/60">Product Catalogue Overview</p>
      </div>

      {/* Top Controls Bar: Category Search Bar + Add Category + Add Product */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Bar matching sketch: search for Product category [🔍] */}
        <div className="relative w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-base-content/40 text-sm">
            🔍
          </div>
          <input
            type="text"
            placeholder="search for Product category..."
            className="input input-bordered w-full pl-10 pr-8 text-sm rounded-xl border-base-300 focus:outline-hidden focus:border-base-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-base-content/50 hover:text-base-content"
            >
              ✕
            </button>
          )}
        </div>

        {/* Action Buttons: [+ Add Category] and [+ Add Product] */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setIsAddCategoryModalOpen(true)}
            className="btn btn-outline rounded-xl px-4 flex-1 sm:flex-none text-xs font-bold gap-1.5 border-base-300 hover:btn-neutral"
          >
            <span>📁 Add Category</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="btn btn-neutral rounded-xl px-5 flex-1 sm:flex-none text-xs font-bold gap-1.5"
          >
            <span>➕ Add Product</span>
          </button>
        </div>
      </div>

      {/* Category Cards Grid */}
      {filteredCategoryNames.length === 0 ? (
        <div className="p-12 text-center bg-base-100 rounded-2xl border border-dashed border-base-300">
          <h3 className="text-base font-bold text-base-content">No category found matching "{searchQuery}"</h3>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="btn btn-xs btn-ghost text-xs mt-2 underline"
          >
            Clear category search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(categoryGroupedProducts).map(([catName, catProds]) => (
            <CategoryCard
              key={catName}
              categoryName={catName}
              products={catProds}
              onClickViewAll={(cat) => setActiveCategoryModal(cat)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {activeCategoryModal && (
        <CategoryViewModal
          categoryName={activeCategoryModal}
          products={products.filter((p) => p.category === activeCategoryModal)}
          onClose={() => setActiveCategoryModal(null)}
          onProductClick={(prod) => setActiveDetailProduct(prod)}
        />
      )}

      {activeDetailProduct && (
        <ProductDetailModal
          product={activeDetailProduct}
          onClose={() => setActiveDetailProduct(null)}
          onEdit={(prod) => setActiveEditProduct(prod)}
          onDelete={handleDeleteProduct}
        />
      )}

      <AddCategoryModal
        isOpen={isAddCategoryModalOpen}
        onClose={() => setIsAddCategoryModalOpen(false)}
        onAddCategory={handleAddCategory}
      />

      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddProduct={handleAddProduct}
        categories={categories}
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
    </div>
  )
}
