import supabase from './supabaseClient'

function mapProduct(row) {
  const stockQuantity = Number(row.stock_quantity ?? 0)
  const lowStockThreshold = Number(row.low_stock_threshold ?? 3)
  const inStock = stockQuantity > 0 && (row.in_stock !== undefined && row.in_stock !== null ? Boolean(row.in_stock) : true)

  return {
    id: row.id,
    name: row.name,
    category: row.product_categories?.name || row.category || '',
    categoryId: row.category_id,
    price: Number(row.price),
    currency: row.currency || 'INR',
    description: row.description || '',
    imageUrl: row.image_url || '',
    attributes: row.attributes || {},
    stockQuantity,
    lowStockThreshold,
    inStock,
    isActive: row.is_active,
    embeddingStatus: row.embedding_status,
  }
}

export function normalizeProductImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return ''
  const url = rawUrl.trim()
  if (!url.startsWith('http://') && !url.startsWith('https://')) return ''

  // 1. Google Drive direct stream converter
  // Matches: drive.google.com/file/d/{ID}/view, drive.google.com/open?id={ID}, etc.
  const gDriveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/)
  if (gDriveMatch && gDriveMatch[1]) {
    const fileId = gDriveMatch[1]
    return `https://lh3.googleusercontent.com/d/${fileId}`
  }

  // 2. Dropbox direct image converter (?dl=0 -> ?raw=1)
  if (url.includes('dropbox.com')) {
    return url.replace(/[?&]dl=0/, '').concat(url.includes('?') ? '&raw=1' : '?raw=1')
  }

  return url
}

export function getFriendlyErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  const message = typeof error === 'string' ? error : error.message || ''
  if (
    /failed to fetch|network\s?error|load failed|networkrequestfailed|fetch failed|econnrefused|err_connection/i.test(
      message
    )
  ) {
    return 'Unable to connect to the server. Please check your internet connection and try again.'
  }
  return message || fallback
}

async function backendRequest(path, options = {}) {
  const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')
  if (!backendUrl) throw new Error('Backend service is not configured')

  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('Authentication session expired. Please sign in again.')

  let response
  try {
    response = await fetch(`${backendUrl}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    })
  } catch (networkError) {
    throw new Error('Unable to connect to the server. Please check your internet connection and try again.', { cause: networkError })
  }

  const body = await response.json().catch(() => null)
  if (!response.ok) throw new Error(body?.detail || 'Unable to complete the request. Please try again later.')
  return body
}

function getImageExtension(file) {
  const extension = file.name.split('.').pop()?.toLowerCase()
  return extension === 'jpeg' ? 'jpg' : extension
}

function validateImageFile(file) {
  if (!file) return null

  const allowedTypes = ['image/jpeg', 'image/png']
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Product images must be JPG, JPEG, or PNG files')
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Product images must be smaller than 5 MB')
  }

  return file
}

async function uploadProductImage(userId, productId, file) {
  const validFile = validateImageFile(file)
  if (!validFile) return null

  const path = `${userId}/${productId}-${Date.now()}.${getImageExtension(validFile)}`
  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(path, validFile, {
      contentType: validFile.type,
      upsert: false,
    })

  if (uploadError) {
    throw new Error(`Product image upload failed: ${uploadError.message}`)
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}

let catalogueCache = null
const CACHE_TTL_MS = 2 * 60 * 1000 // 2 minutes

export function clearCatalogueCache() {
  catalogueCache = null
}

export function getCachedCatalogue() {
  if (!catalogueCache) return null
  const isExpired = Date.now() - catalogueCache.timestamp > CACHE_TTL_MS
  return isExpired ? null : catalogueCache.data
}

export async function getProductCatalogue({ forceRefresh = false } = {}) {
  try {
    if (!forceRefresh && catalogueCache) {
      const isFresh = Date.now() - catalogueCache.timestamp < CACHE_TTL_MS
      if (isFresh) {
        return { data: catalogueCache.data, error: null }
      }
    }

    const data = await backendRequest('/products/catalogue')
    const mapped = {
      categories: data.categories || [],
      products: (data.products || []).map(mapProduct),
    }

    catalogueCache = {
      data: mapped,
      timestamp: Date.now(),
    }

    return {
      data: mapped,
      error: null,
    }
  } catch (error) {
    if (catalogueCache?.data) {
      return { data: catalogueCache.data, error: null }
    }
    return { data: null, error }
  }
}

export async function createProductCategory(name) {
  try {
    const data = await backendRequest('/products/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    })
    
    if (catalogueCache?.data) {
      catalogueCache.data = {
        ...catalogueCache.data,
        categories: [...catalogueCache.data.categories, data],
      }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function deleteProductCategory(categoryId) {
  try {
    await backendRequest(`/products/categories/${encodeURIComponent(categoryId)}`, { method: 'DELETE' })

    if (catalogueCache?.data) {
      const deletedCat = catalogueCache.data.categories.find((c) => c.id === categoryId)
      const deletedCatName = deletedCat?.name
      catalogueCache.data = {
        categories: catalogueCache.data.categories.filter((c) => c.id !== categoryId),
        products: deletedCatName
          ? catalogueCache.data.products.filter((p) => p.category !== deletedCatName && p.categoryId !== categoryId)
          : catalogueCache.data.products,
      }
    }

    return { error: null }
  } catch (error) {
    return { error }
  }
}

export async function createProduct(userId, product) {
  try {
    validateImageFile(product.imageFile)
  } catch (validationError) {
    return { data: null, error: validationError }
  }

  try {
    let data = await backendRequest('/products', {
      method: 'POST',
      body: JSON.stringify({
        category_id: product.categoryId,
        name: product.name,
        description: product.description || '',
        price: product.price,
        currency: product.currency || 'INR',
        attributes: product.attributes || {},
        stock_quantity: product.stockQuantity !== undefined ? Number(product.stockQuantity) : 0,
        low_stock_threshold: product.lowStockThreshold !== undefined ? Number(product.lowStockThreshold) : 3,
      }),
    })

    const imageUrl = await uploadProductImage(userId, data.id, product.imageFile)
    if (imageUrl) {
      data = await backendRequest(`/products/${encodeURIComponent(data.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ image_url: imageUrl }),
      })
    }

    const mapped = mapProduct(data)

    if (catalogueCache?.data) {
      catalogueCache.data = {
        ...catalogueCache.data,
        products: [mapped, ...catalogueCache.data.products],
      }
    }

    return { data: mapped, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function updateProduct(productId, userId, product) {
  try {
    validateImageFile(product.imageFile)
  } catch (validationError) {
    return { data: null, error: validationError }
  }

  try {
    let imageUrl = product.imageFile
      ? await uploadProductImage(userId, productId, product.imageFile)
      : null

    const updates = {
      category_id: product.categoryId,
      name: product.name,
      description: product.description || '',
      price: product.price,
    }

    if (product.stockQuantity !== undefined && product.stockQuantity !== null) {
      updates.stock_quantity = Number(product.stockQuantity)
    }
    if (product.lowStockThreshold !== undefined && product.lowStockThreshold !== null) {
      updates.low_stock_threshold = Number(product.lowStockThreshold)
    }

    if (imageUrl) updates.image_url = imageUrl

    const data = await backendRequest(`/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    })

    const mapped = mapProduct(data)

    if (catalogueCache?.data) {
      catalogueCache.data = {
        ...catalogueCache.data,
        products: catalogueCache.data.products.map((p) => (p.id === mapped.id ? mapped : p)),
      }
    }

    return { data: mapped, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function updateProductStock(productId, stockQuantity, lowStockThreshold) {
  try {
    const body = { stock_quantity: Number(stockQuantity) }
    if (lowStockThreshold !== undefined && lowStockThreshold !== null) {
      body.low_stock_threshold = Number(lowStockThreshold)
    }
    const data = await backendRequest(`/products/${encodeURIComponent(productId)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })

    const mapped = mapProduct(data)

    if (catalogueCache?.data) {
      catalogueCache.data = {
        ...catalogueCache.data,
        products: catalogueCache.data.products.map((p) => (p.id === mapped.id ? mapped : p)),
      }
    }

    return { data: mapped, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function deleteProduct(productId) {
  try {
    await backendRequest(`/products/${encodeURIComponent(productId)}`, { method: 'DELETE' })

    if (catalogueCache?.data) {
      catalogueCache.data = {
        ...catalogueCache.data,
        products: catalogueCache.data.products.filter((p) => p.id !== productId),
      }
    }

    return { error: null }
  } catch (error) {
    return { error }
  }
}

export async function generateProductEmbedding(productId) {
  try {
    return { data: await backendRequest(`/products/${encodeURIComponent(productId)}/embedding`, { method: 'POST' }), error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function suggestCategoryAndPrice(name, description, categories, existingProducts = [], pricingInstructions = '') {
  const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

  if (!backendUrl) {
    throw new Error('Backend service is not configured')
  }

  let response
  try {
    response = await fetch(`${backendUrl}/products/suggest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        description,
        categories,
        existing_products: existingProducts.map((product) => ({
          name: product.name,
          category: product.category,
          price: product.price,
        })),
        pricing_instructions: pricingInstructions,
      }),
    })
  } catch (networkError) {
    throw new Error('Unable to connect to the AI suggestion service. Please check your connection and try again.', { cause: networkError })
  }

  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(body?.detail || 'AI suggestion service is temporarily unavailable. Please try again.')
  }

  return {
    ...body,
    categoryExists: body.category_exists,
    suggestedCategory: body.suggested_category,
    suggestedPrice: body.suggested_price,
    isProductValid: body.is_product_valid,
    message: body.message,
  }
}

export async function bulkCreateProducts(productsList) {
  try {
    const payload = {
      products: productsList.map((p) => ({
        category_id: p.categoryId,
        name: p.name,
        description: p.description || '',
        price: Number(p.price) || 0,
        currency: p.currency || 'INR',
        attributes: p.attributes || {},
        stock_quantity: p.stockQuantity !== undefined ? Number(p.stockQuantity) : 0,
        low_stock_threshold: p.lowStockThreshold !== undefined ? Number(p.lowStockThreshold) : 3,
        image_url: p.imageUrl || null,
      })),
    }

    const data = await backendRequest('/products/bulk', {
      method: 'POST',
      body: JSON.stringify(payload),
    })

    const mapped = (data || []).map(mapProduct)

    if (catalogueCache?.data) {
      catalogueCache.data = {
        ...catalogueCache.data,
        products: [...mapped, ...catalogueCache.data.products],
      }
    }

    return { data: mapped, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export function exportProductsToCSV(products, filename = 'brand-e-catalogue.csv') {
  const headers = ['Name', 'Category', 'Price', 'Currency', 'Stock Quantity', 'Low Stock Threshold', 'In Stock', 'Description', 'Image URL']
  const rows = products.map((p) => [
    `"${(p.name || '').replace(/"/g, '""')}"`,
    `"${(p.category || '').replace(/"/g, '""')}"`,
    p.price ?? 0,
    p.currency || 'INR',
    p.stockQuantity ?? 0,
    p.lowStockThreshold ?? 3,
    (p.stockQuantity > 0 && p.inStock) ? 'Yes' : 'No',
    `"${(p.description || '').replace(/"/g, '""')}"`,
    `"${(p.imageUrl || '').replace(/"/g, '""')}"`,
  ])

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function downloadSampleCSVTemplate() {
  const sampleHeaders = ['Name', 'Category', 'Price', 'Stock Quantity', 'Low Stock Threshold', 'Description', 'Image URL']
  const sampleRows = [
    ['"Velvet Matte Lipstick (Ruby Red)"', '"Makeup"', 899, 25, 5, '"Long lasting matte lipstick with rich pigment and vitamin E."', '""'],
    ['"Hydrating Face Cleanser (150ml)"', '"Skincare"', 549, 40, 8, '"Gentle daily foaming cleanser for sensitive skin."', '""'],
    ['"Classic Oversized Cotton T-Shirt"', '"Clothes"', 1299, 15, 3, '"100% organic cotton oversized crewneck unisex t-shirt."', '""'],
  ]
  const csvContent = [sampleHeaders.join(','), ...sampleRows.map((r) => r.join(','))].join('\r\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', 'sample-product-catalog-template.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
