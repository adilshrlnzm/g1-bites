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
  isOffline = false,
  error,
  currentUserId,
  showVendorLink = true,
  emptyMessage = 'No reviews yet. Be the first to share your experience!',
  onEdit,
  onDelete,
}) {
  return (
    <div>
      {isOffline ? (
        <p className="reviews-offline-banner" role="status">
          Offline mode — showing cached reviews. Posting, editing, and deleting require an internet connection.
        </p>
      ) : (
        isStale && (
          <p className="reviews-stale-banner" role="status">
            Showing cached reviews while syncing latest updates…
          </p>
        )
      )}

      {error && !isOffline && (
        <div className="card error" role="alert" style={{ marginBottom: '0.75rem' }}>
          <p style={{ margin: 0 }}>Could not sync live reviews: {error}</p>
        </div>
      )}

      {loading && reviews.length === 0 ? (
        <Loading />
      ) : reviews.length === 0 ? (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            {isOffline
              ? 'You are offline and no reviews are cached on this device yet. Open reviews once while online to cache them.'
              : emptyMessage}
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
              isOffline={isOffline}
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
