const colors = {
  black: { swatch: '#222222', ar: 'أسود' },
  white: { swatch: '#ffffff', ar: 'أبيض' },
  sand: { swatch: '#d7c7ad', ar: 'رملي' },
  olive: { swatch: '#7d8069', ar: 'زيتوني' },
  champagne: { swatch: '#e1cba5', ar: 'شمبانيا' },
  stone: { swatch: '#bbb7ad', ar: 'حجري' },
  navy: { swatch: '#25314a', ar: 'كحلي' },
  cream: { swatch: '#eee7d7', ar: 'كريمي' },
  charcoal: { swatch: '#444744', ar: 'فحمي' },
  rose: { swatch: '#c88f91', ar: 'وردي' },
  'mid wash': { swatch: '#627c91', ar: 'أزرق متوسط' },
  'light wash': { swatch: '#a7b9c5', ar: 'أزرق فاتح' },
  bone: { swatch: '#e7e0d2', ar: 'عاجي' },
  espresso: { swatch: '#493b32', ar: 'بني داكن' },
  tan: { swatch: '#b88e64', ar: 'جملي' },
  gold: { swatch: '#b69a5b', ar: 'ذهبي' },
  silver: { swatch: '#b9bec4', ar: 'فضي' },
  burgundy: { swatch: '#722f3b', ar: 'نبيتي' },
  red: { swatch: '#b83c42', ar: 'أحمر' },
  blue: { swatch: '#3976a8', ar: 'أزرق' },
  green: { swatch: '#527b62', ar: 'أخضر' },
  beige: { swatch: '#d2bea0', ar: 'بيج' },
  purple: { swatch: '#735579', ar: 'بنفسجي' },
  pink: { swatch: '#d58c9b', ar: 'وردي' },
}

export function getProductColorFilterKey(value, product) {
  const details = product?.colorDetails?.[value]
  if (details?.rainbow === true || details?.rainbow === 'true') return 'rainbow'
  return String(value || '').trim().toLowerCase()
}

export function getProductColorSwatch(value, product) {
  const details = product?.colorDetails?.[value]
  const hex = String(details?.hex || '').trim()
  if (/^#?(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) {
    return hex.startsWith('#') ? hex : `#${hex}`
  }
  return colors[String(value || '').trim().toLowerCase()]?.swatch || '#a5a89e'
}

export function getProductColorStyle(value, product) {
  const details = product?.colorDetails?.[value]
  if (details?.rainbow === true || details?.rainbow === 'true') {
    return { backgroundImage: 'linear-gradient(90deg, #ef4444, #f97316, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6)' }
  }
  const secondHex = String(details?.secondHex || '').trim()
  if (/^#?(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(secondHex)) {
    const first = getProductColorSwatch(value, product)
    const second = secondHex.startsWith('#') ? secondHex : `#${secondHex}`
    const splitAt = Math.min(80, Math.max(20, Number(details.splitAt) || 50))
    return { backgroundImage: `linear-gradient(90deg, ${first} 0 ${splitAt}%, ${second} ${splitAt}% 100%)` }
  }
  return { backgroundColor: getProductColorSwatch(value, product) }
}

export function getProductColorLabel(value, locale = 'en', product) {
  const details = product?.colorDetails?.[value]
  if (details?.rainbow === true || details?.rainbow === 'true') {
    return locale === 'ar' ? 'جميع الألوان' : 'Rainbow colors'
  }
  const customLabel = locale === 'ar' ? details?.nameAr : details?.nameEn
  const firstLabel = typeof customLabel === 'string' && customLabel.trim()
    ? customLabel
    : String(details?.hex || colors[String(value || '').trim().toLowerCase()]?.[locale === 'ar' ? 'ar' : 'en'] || value || '')
  if (details?.secondHex) {
    const secondLabel = locale === 'ar' ? details.secondNameAr : details.secondNameEn
    return `${firstLabel} + ${secondLabel || details.secondHex}`
  }
  if (typeof customLabel === 'string' && customLabel.trim()) return customLabel
  if (typeof details?.hex === 'string' && details.hex.trim()) return details.hex
  const color = colors[String(value || '').trim().toLowerCase()]
  return locale === 'ar' ? color?.ar || value : value
}

export function getProductPriceDetails(product, size) {
  const basePrice = Number(product?.price) || 0
  const baseOriginal = Number(product?.originalPrice) || 0
  const discount = Number(product?.discount) || 0
  const sizePrice = size ? Number(product?.sizePrices?.[size]) : NaN
  const sizeOriginal = size ? Number(product?.sizeOriginalPrices?.[size]) : NaN

  if (Number.isFinite(sizePrice) && sizePrice >= 0) {
    if (Number.isFinite(sizeOriginal) && sizeOriginal > sizePrice) return { price: sizePrice, originalPrice: sizeOriginal }
    if (baseOriginal > basePrice && Math.abs(sizePrice - baseOriginal) < 0.01) return { price: basePrice, originalPrice: sizePrice }
    if (discount > 0 && sizePrice > basePrice) return { price: Math.round(sizePrice * (1 - discount / 100)), originalPrice: sizePrice }
    return { price: sizePrice, originalPrice: baseOriginal > sizePrice ? baseOriginal : 0 }
  }

  if (baseOriginal > basePrice) return { price: basePrice, originalPrice: baseOriginal }
  if (discount > 0 && discount < 100 && basePrice > 0) {
    return { price: basePrice, originalPrice: Math.round(basePrice / (1 - discount / 100)) }
  }
  return { price: basePrice, originalPrice: 0 }
}

export function getProductStartingPriceDetails(product) {
  const sizeNames = Object.keys(product?.sizePrices || {})
  const choices = sizeNames.length
    ? sizeNames.map((size) => getProductPriceDetails(product, size))
    : [getProductPriceDetails(product)]
  return choices.reduce((lowest, choice) => choice.price < lowest.price ? choice : lowest, choices[0] || { price: 0, originalPrice: 0 })
}

export function getProductStartingPrice(product) {
  return getProductStartingPriceDetails(product).price
}
