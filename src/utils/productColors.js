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

export function getProductColorSwatch(value) {
  return colors[String(value || '').trim().toLowerCase()]?.swatch || '#a5a89e'
}

export function getProductColorLabel(value, locale = 'en') {
  const color = colors[String(value || '').trim().toLowerCase()]
  return locale === 'ar' ? color?.ar || value : value
}

export function getProductStartingPrice(product) {
  const sizePrices = Object.values(product?.sizePrices || {})
    .map(Number)
    .filter((price) => Number.isFinite(price) && price >= 0)
  return sizePrices.length ? Math.min(...sizePrices) : Number(product?.price) || 0
}
