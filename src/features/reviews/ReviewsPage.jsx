// Feature: Ratings and Reviews
// Owner: 2411425
// Main /reviews screen: browse shop ratings, filter/sort reviews, and post or edit reviews.
import { useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useVendors } from '../../hooks/useVendors.js'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import { useReviews } from './useReviews.js'
import { computeSummary, sortReviews } from './reviewHelpers.js'
import StarRating from './StarRating.jsx'
import ReviewForm from './ReviewForm.jsx'
import ReviewList from './ReviewList.jsx'
import './reviews.css'

function ReviewsPage() {
  const { user, loading: authLoading } = useAuth()
  const { vendors, loading: vendorsLoading, error: vendorsError, reload } = useVendors()
  const {
    reviews,
    loading: reviewsLoading,
    isStale,
    isOffline,
    error: reviewsError,
    saveReview,
    deleteReview,
  } = useReviews()

  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const formAnchorRef = useRef(null)

  const selectedVendorId = searchParams.get('vendor') || ''
  const orderIdFromUrl = searchParams.get('order') || null

  const [sortBy, setSortBy] = useState('newest')
  const [editingReview, setEditingReview] = useState(null)

  const selectedVendor = useMemo(
    () => vendors.find((v) => v.id === selectedVendorId) ?? null,
    [vendors, selectedVendorId],
  )

  const visibleReviews = useMemo(() => {
    const filtered = selectedVendorId
      ? reviews.filter((r) => r.vendorId === selectedVendorId)
      : reviews
    return sortReviews(filtered, sortBy)
  }, [reviews, selectedVendorId, sortBy])

  const summary = useMemo(() => computeSummary(visibleReviews), [visibleReviews])

  function handleVendorFilterChange(nextVendorId) {
    const next = new URLSearchParams(searchParams)
    if (nextVendorId) {
      next.set('vendor', nextVendorId)
    } else {
      next.delete('vendor')
    }
    next.delete('order')
    setSearchParams(next)
  }

  function handleStartEdit(review) {
    setEditingReview(review)
    formAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function handleDelete(reviewId) {
    await deleteReview(reviewId)
    if (editingReview?.id === reviewId) {
      setEditingReview(null)
    }
  }

  if (authLoading || vendorsLoading) return <Loading />
  if (vendorsError) return <ErrorMessage message={vendorsError} onRetry={reload} />

  if (!user) {
    const returnTo = `${location.pathname}${location.search}`
    return (
      <section>
        <h2 className="section-title">Ratings &amp; Reviews</h2>
        <div className="card reviews-auth-card">
          <h3>Sign in to view and post reviews</h3>
          <p className="muted">
            Read star ratings from fellow IIUM students and share feedback after picking up your order.
          </p>
          <Link className="btn" to="/login" state={{ from: returnTo }}>
            Log in
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Ratings &amp; Reviews</h2>

      <div className="card reviews-summary">
        <div className="reviews-score-block">
          <span className="reviews-average">
            {summary.count > 0 ? summary.average.toFixed(1) : '—'}
          </span>
          <div>
            <StarRating value={summary.average} />
            <p className="muted" style={{ marginTop: '0.25rem' }}>
              {selectedVendor ? selectedVendor.name : 'All CampusEats shops'} ·{' '}
              {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
            </p>
          </div>
        </div>

        {selectedVendor && (
          <Link to={`/vendor/${encodeURIComponent(selectedVendor.id)}`}>
            View {selectedVendor.name} menu →
          </Link>
        )}
      </div>

      <div className="reviews-toolbar">
        <div className="reviews-filter-group">
          <label htmlFor="filter-vendor">Filter by shop</label>
          <select
            id="filter-vendor"
            value={selectedVendorId}
            onChange={(e) => handleVendorFilterChange(e.target.value)}
          >
            <option value="">All vendors</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div className="reviews-filter-group">
          <label htmlFor="sort-reviews">Sort by</label>
          <select
            id="sort-reviews"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="highest">Highest rated</option>
            <option value="lowest">Lowest rated</option>
          </select>
        </div>
      </div>

      <div className="reviews-layout">
        <div ref={formAnchorRef}>
          <ReviewForm
            vendors={vendors}
            initialVendorId={selectedVendorId}
            initialOrderId={orderIdFromUrl}
            existingReviews={reviews}
            editingReview={editingReview}
            isOffline={isOffline}
            onCancelEdit={editingReview ? () => setEditingReview(null) : undefined}
            onSave={saveReview}
          />
        </div>

        <ReviewList
          reviews={visibleReviews}
          loading={reviewsLoading}
          isStale={isStale}
          isOffline={isOffline}
          error={reviewsError}
          currentUserId={user.uid}
          showVendorLink={!selectedVendorId}
          emptyMessage={
            selectedVendor
              ? `No reviews for ${selectedVendor.name} yet. Be the first!`
              : 'No reviews yet. Choose a shop and share your thoughts!'
          }
          onEdit={handleStartEdit}
          onDelete={handleDelete}
        />
      </div>
    </section>
  )
}

export default ReviewsPage
