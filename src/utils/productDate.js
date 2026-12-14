export const NEW_PRODUCT_DAYS = 30

const DAY_IN_MS = 24 * 60 * 60 * 1000

export function getProductCreatedAt(product) {
  const timestamp = Date.parse(product.createdAt || '')
  return Number.isFinite(timestamp) ? timestamp : 0
}

export function isProductNew(product, now = Date.now()) {
  if (typeof product?.isNew === 'boolean') return product.isNew
  const createdAt = getProductCreatedAt(product)
  const age = now - createdAt
  return createdAt > 0 && age >= 0 && age < NEW_PRODUCT_DAYS * DAY_IN_MS
}

export function createProductRecord(product, createdAt = new Date()) {
  return { ...product, createdAt: createdAt.toISOString() }
}
