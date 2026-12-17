const DAY_IN_MS = 24 * 60 * 60 * 1000

export function getProductCreatedAt(product) {
  const timestamp = Date.parse(product.createdAt || '')
  return Number.isFinite(timestamp) ? timestamp : 0
}

export function sortProductsByNewest(products) {
  return [...products].sort((first, second) => getProductCreatedAt(second) - getProductCreatedAt(first))
}

export function getProductNewBadgeExpiry(product) {
  const explicitExpiry = Date.parse(product?.newBadgeUntil || '')
  if (Number.isFinite(explicitExpiry)) return explicitExpiry
  const createdAt = getProductCreatedAt(product)
  return createdAt ? createdAt + DAY_IN_MS : 0
}

export function isProductNew(product, now = Date.now()) {
  if (product?.isNew === false) return false
  if (product?.newBadgeMode === 'off') return false
  if (product?.newBadgeMode === 'always') return true
  if (product?.newBadgeMode === '24h') {
    return getProductNewBadgeExpiry(product) > now
  }
  if (typeof product?.isNew === 'boolean') return product.isNew
  const createdAt = getProductCreatedAt(product)
  const age = now - createdAt
  return createdAt > 0 && age >= 0 && age < DAY_IN_MS
}

export function createProductRecord(product, createdAt = new Date()) {
  return { ...product, createdAt: createdAt.toISOString() }
}
