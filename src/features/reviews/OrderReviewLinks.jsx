// Feature: Ratings and Reviews
// Owner: 2411425
// Drop-in order-to-review shortcuts for OrdersPage (/orders).
import { useMemo } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useVendors } from '../../hooks/useVendors.js'
import { useReviews } from './useReviews.js'
import { findVendorsForOrder } from './reviewHelpers.js'
import './reviews.css'

// Loaded once at OrdersPage level so multiple orders share a single vendors fetch & reviews listener.
export function useOrderReviewData() {
  const { user } = useAuth()
  const { vendors } = useVendors()
  const { reviews } = useReviews()

  const reviewedVendorIds = useMemo(() => {
    if (!user) return new Set()
    return new Set(reviews.filter((r) => r.userId === user.uid).map((r) => r.vendorId))
  }, [reviews, user])

  return { vendors, reviewedVendorIds }
}

function OrderReviewLinks({ order, reviewData }) {
  const matchedVendors = useMemo(
    () => findVendorsForOrder(order, reviewData?.vendors),
    [order, reviewData?.vendors],
  )

  if (matchedVendors.length === 0) return null

  return (
    <div className="order-review-links">
      {matchedVendors.map((vendor) => {
        const alreadyReviewed = reviewData?.reviewedVendorIds?.has(vendor.id)
        const target = `/reviews?vendor=${encodeURIComponent(vendor.id)}&order=${encodeURIComponent(order.id)}`
        return (
          <Link key={vendor.id} to={target} className="order-review-link">
            {alreadyReviewed ? `Edit review · ${vendor.name}` : `Rate ${vendor.name}`}
          </Link>
        )
      })}
    </div>
  )
}

export default OrderReviewLinks
