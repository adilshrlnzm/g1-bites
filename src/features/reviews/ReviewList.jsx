// Feature: Ratings and Reviews
// Owner: 2411425
// Renders review loading, stale-cache sync, error, empty, and card list states.
import { Loading } from '../../components/Status.jsx'
import ReviewCard from './ReviewCard.jsx'
import './reviews.css'

function ReviewList({
  reviews,
  loading,
  isStale,
  error,
  currentUserId,
  showVendorLink = true,
  emptyMessage = 'No reviews yet. Be the first to share your experience!',
  onEdit,
  onDelete,
}) {
  return (
    <div>
      {isStale && (
        <p className="reviews-stale-banner" role="status">
          Showing cached reviews while syncing latest updates…
        </p>
      )}

      {error && (
        <div className="card error" role="alert" style={{ marginBottom: '0.75rem' }}>
          <p style={{ margin: 0 }}>Could not sync live reviews: {error}</p>
        </div>
      )}

      {loading && reviews.length === 0 ? (
        <Loading />
      ) : reviews.length === 0 ? (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            {emptyMessage}
          </p>
        </div>
      ) : (
        <ul className="review-list">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              currentUserId={currentUserId}
              showVendorLink={showVendorLink}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

export default ReviewList
