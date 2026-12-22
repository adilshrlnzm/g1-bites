// Feature: Ratings and Reviews
// Owner: 2411425
// Pure helper functions for validation, formatting, summaries, and order-to-vendor lookup.

export const MAX_COMMENT_LENGTH = 300

// Deterministic document ID: guarantees at most one review per user per vendor.
export function buildReviewId(uid, vendorId) {
  return `${uid}_${vendorId}`
}

// Public display name for a review (avoids exposing a user's full email address).
export function getAuthorName(user) {
  const displayName = user?.displayName?.trim()
  if (displayName) return displayName.slice(0, 80)

  const emailPrefix = user?.email?.split('@')[0]?.trim()
  if (emailPrefix) return emailPrefix.slice(0, 80)

  return 'Student'
}

// Plain validation function (same pattern as CheckoutForm) so it is easy to test and read.
export function validateReview({ vendorId, rating, comment }) {
  const errors = {}

  if (!vendorId) {
    errors.vendorId = 'Choose a vendor to review.'
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Select a star rating from 1 to 5.'
  }

  if ((comment ?? '').trim().length > MAX_COMMENT_LENGTH) {
    errors.comment = `Keep your review under ${MAX_COMMENT_LENGTH} characters.`
  }

  return errors
}

// Compute average star score (rounded to 1 decimal) and total review count.
export function computeSummary(reviews) {
  if (!reviews || reviews.length === 0) {
    return { average: 0, count: 0 }
  }

  const total = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0)
  return {
    average: Math.round((total / reviews.length) * 10) / 10,
    count: reviews.length,
  }
}

// Sort reviews without mutating the original array.
export function sortReviews(reviews, sortBy = 'newest') {
  const list = [...reviews]

  if (sortBy === 'highest') {
    return list.sort((a, b) => b.rating - a.rating || (b.updatedAtMs || 0) - (a.updatedAtMs || 0))
  }

  if (sortBy === 'lowest') {
    return list.sort((a, b) => a.rating - b.rating || (b.updatedAtMs || 0) - (a.updatedAtMs || 0))
  }

  return list.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0))
}

// Match localStorage order lines back to their vendor(s) using vendors.json menu item IDs.
export function findVendorsForOrder(order, vendors) {
  if (!order?.lines || !vendors?.length) return []

  const seen = new Set()
  const matched = []

  for (const line of order.lines) {
    const itemId = line?.item?.id
    if (!itemId) continue

    const vendor = vendors.find((v) => v.menu?.some((menuItem) => menuItem.id === itemId))
    if (vendor && !seen.has(vendor.id)) {
      seen.add(vendor.id)
      matched.push(vendor)
    }
  }

  return matched
}

// Format a millisecond timestamp into a concise readable date.
export function formatReviewDate(ms) {
  if (!ms) return 'Just now'

  try {
    return new Intl.DateTimeFormat('en-MY', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms))
  } catch {
    return new Date(ms).toLocaleDateString()
  }
}
