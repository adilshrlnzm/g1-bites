// Feature: Ratings and Reviews
// Owner: 2411425
// Drop-in vendor reviews section for VendorPage (/vendor/:id).
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useReviews } from './useReviews.js'
import { computeSummary } from './reviewHelpers.js'
import StarRating from './StarRating.jsx'
import ReviewForm from './ReviewForm.jsx'
import ReviewList from './ReviewList.jsx'
import './reviews.css'

function VendorReviews({ vendor }) {
  const { user } = useAuth()
  const { reviews, loading, isStale, isOffline, error, saveReview, deleteReview } = useReviews(vendor.id)
  const [showForm, setShowForm] = useState(false)

  const summary = useMemo(() => computeSummary(reviews), [reviews])
  const myReview = useMemo(
    () => (user ? reviews.find((r) => r.userId === user.uid) ?? null : null),
    [reviews, user],
  )

  if (!user) {
    return (
      <section className="vendor-reviews-section">
        <h3 className="section-title">Ratings &amp; Reviews</h3>
        <div className="card reviews-auth-card">
          <p className="muted" style={{ margin: 0 }}>
            Log in to read student reviews for {vendor.name} or leave your own rating.
          </p>
          <Link
            className="btn"
            to="/login"
            state={{ from: `/vendor/${encodeURIComponent(vendor.id)}` }}
          >
            Log in to view reviews
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="vendor-reviews-section">
      <div className="vendor-reviews-header">
        <div>
          <h3 className="section-title">Ratings &amp; Reviews</h3>
          <p className="muted">
            {summary.count > 0 ? (
              <>
                <StarRating value={summary.average} showValue /> · {summary.count}{' '}
                {summary.count === 1 ? 'review' : 'reviews'}
              </>
            ) : (
              'No ratings yet'
            )}
          </p>
        </div>

        <div className="vendor-reviews-controls">
          <button
            type="button"
            className="btn"
            onClick={() => setShowForm((open) => !open)}
          >
            {showForm ? 'Close form' : myReview ? 'Edit your review' : 'Write a review'}
          </button>
          <Link to={`/reviews?vendor=${encodeURIComponent(vendor.id)}`}>
            All reviews →
          </Link>
        </div>
      </div>

      {showForm && (
        <div className="vendor-reviews-form-wrap">
          <ReviewForm
            lockedVendor={vendor}
            existingReviews={reviews}
            editingReview={myReview}
            isOffline={isOffline}
            onCancelEdit={() => setShowForm(false)}
            onSave={async (payload) => {
              const result = await saveReview(payload)
              setShowForm(false)
              return result
            }}
          />
        </div>
      )}

      <ReviewList
        reviews={reviews}
        loading={loading}
        isStale={isStale}
        isOffline={isOffline}
        error={error}
        currentUserId={user.uid}
        showVendorLink={false}
        emptyMessage={`No reviews for ${vendor.name} yet.`}
        onEdit={() => setShowForm(true)}
        onDelete={deleteReview}
      />
    </section>
  )
}

export default VendorReviews
