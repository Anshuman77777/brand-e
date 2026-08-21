import supabase from './supabaseClient'

function mapProduct(row) {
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
    isActive: row.is_active,
    embeddingStatus: row.embedding_status,
  }
}

async function backendRequest(path, options = {}) {
  const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')
  if (!backendUrl) throw new Error('VITE_BACKEND_DEV is not configured')

  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('Authentication session expired')

  const response = await fetch(`${backendUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new Error(body?.detail || 'Catalogue request failed')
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

async function uploadProductImage(userId, productId, file, shouldUpsert = false) {
  const validFile = validateImageFile(file)
  if (!validFile) return null

  const path = `${userId}/${productId}.${getImageExtension(validFile)}`
  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(path, validFile, {
      contentType: validFile.type,
      upsert: shouldUpsert,
    })

  if (uploadError) {
    throw new Error(`Product image upload failed: ${uploadError.message}`)
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}

export async function getProductCatalogue() {
  try {
    const data = await backendRequest('/products/catalogue')
    return {
      data: {
        categories: data.categories || [],
        products: (data.products || []).map(mapProduct),
      },
      error: null,
    }
  } catch (error) {
    return { data: null, error }
  }
}

export async function createProductCategory(name) {
  try {
    return { data: await backendRequest('/products/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }), error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function deleteProductCategory(categoryId) {
  try {
    await backendRequest(`/products/categories/${encodeURIComponent(categoryId)}`, { method: 'DELETE' })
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
      }),
    })

    const imageUrl = await uploadProductImage(userId, data.id, product.imageFile)
    if (imageUrl) {
      data = await backendRequest(`/products/${encodeURIComponent(data.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ image_url: imageUrl }),
      })
    }

    return { data: mapProduct(data), error: null }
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
    let data = await backendRequest(`/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        category_id: product.categoryId,
        name: product.name,
        description: product.description || '',
        price: product.price,
      }),
    })

    if (product.imageFile) {
      const imageUrl = await uploadProductImage(userId, productId, product.imageFile)
      data = await backendRequest(`/products/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ image_url: imageUrl }),
      })
    }

    return { data: mapProduct(data), error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function deleteProduct(productId) {
  try {
    await backendRequest(`/products/${encodeURIComponent(productId)}`, { method: 'DELETE' })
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

export async function suggestCategoryAndPrice(name, description, categories, existingProducts = []) {
  const backendUrl = import.meta.env.VITE_BACKEND_DEV?.replace(/\/$/, '')

  if (!backendUrl) {
    throw new Error('VITE_BACKEND_DEV is not configured')
  }

  const response = await fetch(`${backendUrl}/products/suggest`, {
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
    }),
  })

  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(body?.detail || 'AI suggestion failed')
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
