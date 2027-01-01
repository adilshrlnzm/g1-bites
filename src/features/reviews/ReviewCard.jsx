// Feature: Ratings and Reviews
// Owner: 2411425
// Displays a single review card with owner-only edit and delete actions.
import { useState } from 'react'
import { Link } from 'react-router'
import StarRating from './StarRating.jsx'
import { formatReviewDate } from './reviewHelpers.js'
import './reviews.css'

function ReviewCard({ review, currentUserId, showVendorLink = true, isOffline = false, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const isOwner = Boolean(currentUserId && currentUserId === review.userId)
  const isEdited = review.updatedAtMs && review.createdAtMs && review.updatedAtMs - review.createdAtMs > 5000

  async function handleConfirmDelete() {
    setDeleting(true)
    setDeleteError('')
    try {
      await onDelete?.(review.id)
    } catch (err) {
      setDeleteError(err?.message || 'Could not delete review.')
      setDeleting(false)
    }
  }

  return (
    <li className="card">
      <div className="review-card-top">
        <StarRating value={review.rating} showValue />
        {showVendorLink && (
          <Link
            to={`/vendor/${encodeURIComponent(review.vendorId)}`}
            className="tag review-vendor-link"
          >
            {review.vendorName}
          </Link>
        )}
      </div>

      {review.comment ? (
        <p className="review-comment">{review.comment}</p>
      ) : (
        <p className="muted review-empty-comment">Rated without a written comment.</p>
      )}

      <div className="review-meta">
        <div className="review-meta-left">
          <span>
            <strong>{review.authorName}</strong> · {formatReviewDate(review.updatedAtMs)}
            {isEdited ? ' (edited)' : ''}
          </span>
          {review.orderId && <span className="review-order-pill">After pickup</span>}
        </div>

        {isOwner && (
          <div className="review-actions">
            {confirming ? (
              <span className="review-confirm">
                <span>Delete?</span>
                <button
                  type="button"
                  className="review-action-btn danger"
                  disabled={deleting || isOffline}
                  title={isOffline ? 'Reconnect to the internet to delete reviews' : undefined}
                  onClick={handleConfirmDelete}
                >
                  {deleting ? 'Deleting…' : 'Yes'}
                </button>
                <button
                  type="button"
                  className="review-action-btn"
                  disabled={deleting}
                  onClick={() => {
                    setConfirming(false)
                    setDeleteError('')
                  }}
                >
                  No
                </button>
              </span>
            ) : (
              <>
                <button
                  type="button"
                  className="review-action-btn"
                  disabled={isOffline}
                  title={isOffline ? 'Reconnect to the internet to edit reviews' : undefined}
                  onClick={() => onEdit?.(review)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="review-action-btn danger"
                  disabled={isOffline}
                  title={isOffline ? 'Reconnect to the internet to delete reviews' : undefined}
                  onClick={() => setConfirming(true)}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {deleteError && (
        <p className="field-error" role="alert">
          {deleteError}
        </p>
      )}
    </li>
  )
}

export default ReviewCard
