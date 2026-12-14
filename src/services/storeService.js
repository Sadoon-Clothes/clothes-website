import exampleData from '../data/storeData.example.json'
import { createProductRecord } from '../utils/productDate'

const localCatalog = import.meta.glob('../data/storeData.json', { eager: true, import: 'default' })
const data = localCatalog['../data/storeData.json'] || exampleData
export const storeData = data
export const getLocalizedContent = (section, key, locale) => {
  if (locale !== 'ar') return {}
  return data.translations?.[locale]?.[section]?.[key] || {}
}
export const productService = {
  getAll: () => Promise.resolve(data.products),
  getBySlug: (slug) => Promise.resolve(data.products.find((product) => product.slug === slug)),
  getByCategory: (categoryId) => Promise.resolve(data.products.filter((product) => product.categoryId === Number(categoryId))),
  create: (product) => Promise.resolve(createProductRecord({ ...product, id: product.id ?? Date.now() })),
}
export const categoryService = {
  getAll: () => Promise.resolve(data.categories),
  getBySlug: (slug) => Promise.resolve(data.categories.find((category) => category.slug === slug)),
}
export const reviewService = {
  getByProduct: (productId) => Promise.resolve(data.reviews.filter((review) => review.productId === Number(productId))),
  submit: (review) => Promise.resolve({ ...review, id: Date.now(), date: new Date().toISOString().slice(0, 10) }),
}
