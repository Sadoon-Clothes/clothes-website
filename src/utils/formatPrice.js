export function formatPrice(amount, locale = 'ar') {
  if (locale === 'ar') {
    const number = new Intl.NumberFormat('en-EG', {
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0)
    return `\u2066${number}\u00a0ج.م\u2069`
  }

  return new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  }).format(amount)
}
