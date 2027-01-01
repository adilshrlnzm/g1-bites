// Feature: Ratings and Reviews
// Owner: 2411425
// Controlled form for submitting or updating a user's single review for a vendor.
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import StarRating from './StarRating.jsx'
import { MAX_COMMENT_LENGTH, validateReview } from './reviewHelpers.js'
import './reviews.css'

function ReviewForm({
  vendors = [],
  lockedVendor = null,
  initialVendorId = '',
  initialOrderId = null,
  existingReviews = [],
  editingReview = null,
  isOffline = false,
  onCancelEdit,
  onSave,
}) {
  const { user } = useAuth()
  const location = useLocation()

  const [vendorId, setVendorId] = useState(lockedVendor?.id || editingReview?.vendorId || initialVendorId || '')
  const [rating, setRating] = useState(editingReview?.rating ?? 0)
  const [comment, setComment] = useState(editingReview?.comment ?? '')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [notice, setNotice] = useState('')

  // Sync vendor selection when parent changes lockedVendor, editingReview, or URL param.
  useEffect(() => {
    if (editingReview) {
      setVendorId(editingReview.vendorId)
      return
    }
    if (lockedVendor?.id) {
      setVendorId(lockedVendor.id)
      return
    }
    if (initialVendorId) {
      setVendorId(initialVendorId)
    }
  }, [editingReview, lockedVendor?.id, initialVendorId])

  // Look up whether the signed-in user already has a review for the chosen vendor.
  const myExistingReview = useMemo(() => {
    if (editingReview) return editingReview
    if (!user || !vendorId) return null
    return existingReviews.find((r) => r.userId === user.uid && r.vendorId === vendorId) ?? null
  }, [editingReview, existingReviews, user, vendorId])

  // Pre-fill existing rating/comment when selecting a vendor the user already reviewed.
  useEffect(() => {
    if (myExistingReview) {
      setRating(myExistingReview.rating)
      setComment(myExistingReview.comment ?? '')
    } else {
      setRating(0)
      setComment('')
    }
    setErrors({})
    setSubmitError('')
  }, [myExistingReview?.id, vendorId])

  if (!user) {
    const returnTo = `${location.pathname}${location.search}`
    return (
      <div className="card reviews-auth-card">
        <h3>Write a review</h3>
        <p className="muted">Log in with your CampusEats account to rate a shop and share a short review.</p>
        <Link className="btn" to="/login" state={{ from: returnTo }}>
          Log in to review
        </Link>
      </div>
    )
  }

  const selectedVendor = lockedVendor || vendors.find((v) => v.id === vendorId)
  const vendorName = selectedVendor?.name || myExistingReview?.vendorName || vendorId
  const isUpdating = Boolean(myExistingReview)
  const charCount = comment.trim().length

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')
    setSubmitError('')

    if (isOffline) {
      setSubmitError('You are offline. Reconnect to the internet to save your review.')
      return
    }

    const found = validateReview({ vendorId, rating, comment })
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    try {
      const result = await onSave({
        vendorId,
        vendorName,
        rating,
        comment,
        orderId: initialOrderId,
      })
      setNotice(result?.mode === 'updated' ? 'Your review was updated.' : 'Thanks! Your review was published.')
      if (editingReview) {
        onCancelEdit?.()
      }
    } catch (err) {
      setSubmitError(err?.message || 'Could not save your review. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card form reviews-form" onSubmit={handleSubmit} noValidate>
      <h3>{isUpdating ? 'Update your review' : 'Write a review'}</h3>

      {isOffline && (
        <p className="reviews-offline-banner" role="status">
          You are offline. Reconnect to post or update a review.
        </p>
      )}

      {initialOrderId && (
        <p className="muted">
          Linked to pickup order <span className="review-order-pill">{initialOrderId}</span>
        </p>
      )}

      {lockedVendor ? (
        <p className="muted">
          Reviewing <strong>{lockedVendor.name}</strong>
        </p>
      ) : (
        <>
          <label htmlFor="review-vendor">Shop</label>
          <select
            id="review-vendor"
            value={vendorId}
            disabled={Boolean(editingReview)}
            onChange={(e) => {
              setVendorId(e.target.value)
              setNotice('')
            }}
          >
            <option value="">Choose a vendor…</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          {errors.vendorId && <p className="field-error">{errors.vendorId}</p>}
        </>
      )}

      {isUpdating && !editingReview && (
        <p className="reviews-hint">
          You already reviewed {vendorName}. Submitting will update your existing review.
        </p>
      )}

      <label>Rating</label>
      <StarRating
        value={rating}
        interactive
        label={`Rating for ${vendorName || 'selected vendor'}`}
        onChange={(nextRating) => {
          setRating(nextRating)
          setErrors((prev) => ({ ...prev, rating: undefined }))
        }}
      />
      {errors.rating && <p className="field-error">{errors.rating}</p>}

      <label htmlFor="review-comment">Short review (optional)</label>
      <textarea
        id="review-comment"
        placeholder="How was the food, portion, or pickup wait time?"
        value={comment}
        maxLength={MAX_COMMENT_LENGTH + 40}
        onChange={(e) => {
          setComment(e.target.value)
          setErrors((prev) => ({ ...prev, comment: undefined }))
        }}
      />
      <div className="reviews-char-row">
        {errors.comment ? <p className="field-error">{errors.comment}</p> : <span />}
        <p className={charCount > MAX_COMMENT_LENGTH ? 'reviews-char-count over' : 'reviews-char-count'}>
          {charCount}/{MAX_COMMENT_LENGTH}
        </p>
      </div>

      {submitError && (
        <p className="field-error" role="alert">
          {submitError}
        </p>
      )}
      {notice && (
        <p className="reviews-notice" role="status">
          {notice}
        </p>
      )}

      <div className="reviews-form-actions">
        <button type="submit" className="btn" disabled={busy || isOffline}>
          {isOffline
            ? 'Offline — reconnect to save'
            : busy
              ? 'Saving…'
              : isUpdating
                ? 'Update review'
                : 'Post review'}
        </button>
        {onCancelEdit && (editingReview || lockedVendor) && (
          <button type="button" className="btn btn-outline" onClick={onCancelEdit} disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default ReviewForm
