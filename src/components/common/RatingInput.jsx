import { useState } from 'react'
import { Star } from 'lucide-react'

export default function RatingInput({ value, onChange, locale = 'en' }) {
  const [hovered, setHovered] = useState(0)
  const shown = hovered || value
  const label = locale === 'ar' ? (count) => `${count} من 5 نجوم` : (count) => `${count} out of 5 stars`

  return <div className="rating-input" role="radiogroup" aria-label={locale === 'ar' ? 'تقييمك' : 'Your rating'} onMouseLeave={() => setHovered(0)}>
    {[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" role="radio" aria-checked={value === star} aria-label={label(star)} title={label(star)} onMouseEnter={() => setHovered(star)} onFocus={() => setHovered(star)} onBlur={() => setHovered(0)} onClick={() => onChange(star)} onKeyDown={(event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); onChange(Math.min(5, value + 1)) }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); onChange(Math.max(1, value - 1)) }
    }}><Star size={28} strokeWidth={1.8} fill={star <= shown ? 'currentColor' : 'none'} /></button>)}
  </div>
}
