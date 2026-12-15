import { createProductRecord } from '../utils/productDate'

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'https://clothes-backend-three.vercel.app/api').replace(/\/$/, '')

export let storeData

async function request(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    cache: options.cache || 'no-store',
  })
  if (!response.ok) throw new Error(`store_api_http_${response.status}`)
  return response.json()
}

function isStoreData(data) {
  const collections = ['banners', 'categories', 'subcategories', 'brands', 'products', 'offers', 'reviews']
  return data && typeof data === 'object'
    && data.store && typeof data.store === 'object'
    && collections.every((key) => Array.isArray(data[key]))
}

export async function initializeStore() {
  const data = await request('/store')
  if (!isStoreData(data)) {
    throw new Error('invalid_store_data')
  }
  storeData = data
}

export const getLocalizedContent = (section, key, locale) => {
  if (locale !== 'ar') return {}
  return storeData.translations?.[locale]?.[section]?.[key] || {}
}
export const productService = {
  getAll: () => Promise.resolve(storeData.products),
  getBySlug: (slug) => Promise.resolve(storeData.products.find((product) => product.slug === slug)),
  getByCategory: (categoryId) => Promise.resolve(storeData.products.filter((product) => product.categoryId === Number(categoryId))),
  create: (product) => Promise.resolve(createProductRecord({ ...product, id: product.id ?? Date.now() })),
}
export const categoryService = {
  getAll: () => Promise.resolve(storeData.categories),
  getBySlug: (slug) => Promise.resolve(storeData.categories.find((category) => category.slug === slug)),
}
export const reviewService = {
  getByProduct: (productId) => Promise.resolve(storeData.reviews.filter((review) => review.productId === Number(productId))),
  submit: async (review) => {
    const result = await request('/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    })
    const product = storeData.products.find((item) => item.id === result.product.id)
    if (product) Object.assign(product, result.product)
    storeData.reviews.push(result.review)
    return result.review
  },
}
