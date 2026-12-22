export function getDisplayPriceAmount(amount) {
  const value = Number(amount) || 0
  return value > 0 && Number.isInteger(value) && value % 10 === 0 ? value - 1 : value
}

export function formatPrice(amount, locale = 'ar') {
  const displayAmount = getDisplayPriceAmount(amount)
  if (locale === 'ar') {
    const number = new Intl.NumberFormat('en-EG', {
      maximumFractionDigits: 0,
    }).format(displayAmount)
    return `\u2066${number}\u00a0EGP\u2069`
  }

  return new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  }).format(displayAmount)
}
