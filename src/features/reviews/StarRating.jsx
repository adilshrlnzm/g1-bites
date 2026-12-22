// Feature: Ratings and Reviews
// Owner: 2411425
// Reusable 1-to-5 star component supporting interactive selection and read-only display.
import { useState } from 'react'
import './reviews.css'

const STARS = [1, 2, 3, 4, 5]
const LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Great',
  5: 'Amazing',
}

function StarRating({ value = 0, onChange, interactive = false, showValue = false, label = 'Star rating' }) {
  const [hovered, setHovered] = useState(0)

  if (!interactive) {
    const rounded = Math.round(value)
    return (
      <span className="star-display" aria-label={`${value} out of 5 stars`}>
        {STARS.map((star) => (
          <span
            key={star}
            className={star <= rounded ? 'star-filled' : 'star-empty'}
            aria-hidden="true"
          >
            {star <= rounded ? '★' : '☆'}
          </span>
        ))}
        {showValue && <span className="star-value">{Number(value).toFixed(1)}</span>}
      </span>
    )
  }

  const activeStar = hovered || value

  return (
    <div
      className="star-picker"
      role="radiogroup"
      aria-label={label}
      onMouseLeave={() => setHovered(0)}
    >
      {STARS.map((star) => {
        const isFilled = star <= activeStar
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'} — ${LABELS[star]}`}
            className={isFilled ? 'star-btn filled' : 'star-btn'}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange?.(star)}
          >
            {isFilled ? '★' : '☆'}
          </button>
        )
      })}
      <span className="star-label">
        {activeStar ? `${activeStar}/5 · ${LABELS[activeStar]}` : 'Tap a star'}
      </span>
    </div>
  )
}

export default StarRating
