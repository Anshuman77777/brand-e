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

  const [categories, setCategories] = useState([
    'Makeup',
    'Clothes',
    'Jewellery',
    
  ])

  const [searchQuery, setSearchQuery] = useState('')

  const [activeCategoryModal, setActiveCategoryModal] = useState(null)
  const [activeDetailProduct, setActiveDetailProduct] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false)
  const [activeEditProduct, setActiveEditProduct] = useState(null)

  const [toastMsg, setToastMsg] = useState('')

  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

  // Add Category
  const handleAddCategory = (newCategoryName) => {
    if (
      categories.some(
        (c) => c.toLowerCase() === newCategoryName.toLowerCase()
      )
    ) {
      showToast(`Category "${newCategoryName}" already exists!`)
      return
    }

    setCategories((prev) => [...prev, newCategoryName])
    showToast(`Added new category "${newCategoryName}"!`)
  }

  // Add Product
  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev])

    if (!categories.includes(newProduct.category)) {
      setCategories((prev) => [...prev, newProduct.category])
    }

    showToast(
      `Added "${newProduct.name}" to ${newProduct.category}!`
    )
  }

  // Update Product
  const handleUpdateProduct = (updatedFields) => {
    if (!activeEditProduct) return

    setProducts((prev) =>
      prev.map((p) =>
        p.id === activeEditProduct.id
          ? { ...p, ...updatedFields }
          : p
      )
    )

    if (
      activeDetailProduct &&
      activeDetailProduct.id === activeEditProduct.id
    ) {
      setActiveDetailProduct({
        ...activeDetailProduct,
        ...updatedFields,
      })
    }

    setActiveEditProduct(null)
    showToast('Product updated successfully!')
  }

  // Delete Product
  const handleDeleteProduct = (productId) => {
    const target = products.find((p) => p.id === productId)

    setProducts((prev) =>
      prev.filter((p) => p.id !== productId)
    )

    setActiveDetailProduct(null)

    if (target) {
      showToast(`Deleted "${target.name}".`)
    }
  }

  // Filter categories
  const filteredCategoryNames = useMemo(() => {
    if (!searchQuery.trim()) return categories

    const q = searchQuery.toLowerCase()

    return categories.filter((cat) =>
      cat.toLowerCase().includes(q)
    )
  }, [categories, searchQuery])

  // Group products by category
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

      {/* ================= CONTROLS ================= */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          {/* Search */}
          <div className="relative w-full lg:max-w-md">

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
              placeholder="Search product categories..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 transition hover:text-slate-700"
              >
                ✕
              </button>
            )}
          </div>

          {/* Actions */}
          <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">

            <button
              type="button"
              onClick={() => setIsAddCategoryModalOpen(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
            >
              <span className="text-base">＋</span>
              Add Category
            </button>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow-md"
            >
              <span className="text-base">＋</span>
              Add Product
            </button>

          </div>
        </div>
      </div>

      {/* ================= CATEGORY SUMMARY ================= */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Categories
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {categories.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Products
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {products.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Visible Categories
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {filteredCategoryNames.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Catalogue Status
          </p>

          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-sm font-semibold text-emerald-600">
              Active
            </span>
          </div>
        </div>

      </div>

      {/* ================= CATEGORY CARDS ================= */}
      {filteredCategoryNames.length === 0 ? (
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
            No category found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            No category matches "{searchQuery}".
          </p>

          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-4 rounded-xl px-4 py-2 text-sm font-semibold text-violet-600 transition hover:bg-violet-50"
          >
            Clear search
          </button>

        </div>
      ) : (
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
          onProductClick={(prod) =>
            setActiveDetailProduct(prod)
          }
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
        onClose={() =>
          setIsAddCategoryModalOpen(false)
        }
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