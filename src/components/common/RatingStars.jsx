export default function RatingStars({ rating = 0, size = 14 }) {
  return <span className="stars" aria-label={`${rating} out of 5 stars`} style={{ '--star-size': `${size}px` }}>{[1,2,3,4,5].map((star) => <span key={star} className={star <= Math.round(rating) ? 'star filled' : 'star'}>★</span>)}</span>
}
