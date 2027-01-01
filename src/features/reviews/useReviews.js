// Feature: Ratings and Reviews
// Owner: 2411425
// Custom hook for reading, creating, editing, and deleting Firestore reviews
// with Stale-While-Revalidate local caching and live onSnapshot updates.
import { useEffect, useState } from 'react'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'
import { useAuth } from '../../hooks/useAuth.js'
import { buildReviewId, getAuthorName } from './reviewHelpers.js'

const CACHE_KEY = 'campuseats-reviews-v1'

function normalizeReview(docSnap) {
  const data = docSnap.data()
  const now = Date.now()
  return {
    id: docSnap.id,
    vendorId: data.vendorId,
    vendorName: data.vendorName,
    rating: Number(data.rating),
    comment: data.comment ?? '',
    userId: data.userId,
    authorName: data.authorName ?? 'Student',
    orderId: data.orderId ?? null,
    createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : now,
    updatedAtMs: data.updatedAt?.toMillis ? data.updatedAt.toMillis() : now,
  }
}

function readCache(vendorId) {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const filtered = vendorId ? parsed.filter((r) => r.vendorId === vendorId) : parsed
    return filtered.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0))
  } catch {
    return []
  }
}

function writeCache(freshItems, vendorId) {
  try {
    if (!vendorId) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(freshItems))
      return
    }

    const existing = readCache(null).filter((r) => r.vendorId !== vendorId)
    const merged = [...freshItems, ...existing].sort(
      (a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0),
    )
    localStorage.setItem(CACHE_KEY, JSON.stringify(merged))
  } catch {
    // Ignore storage quota / private-mode errors and continue using live data.
  }
}

export function useReviews(vendorId = null) {
  const { user, loading: authLoading } = useAuth()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [isStale, setIsStale] = useState(false)
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  )
  const [error, setError] = useState(null)

  // Track browser online/offline transitions so the UI can show offline cached status.
  useEffect(() => {
    function handleOnline() {
      setIsOffline(false)
    }

    function handleOffline() {
      setIsOffline(true)
      setLoading(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    if (authLoading) {
      setLoading(true)
      return
    }

    // Firestore rules require a signed-in user to read reviews.
    if (!user) {
      setReviews([])
      setLoading(false)
      setIsStale(false)
      setError(null)
      return
    }

    const offlineNow = typeof navigator !== 'undefined' && !navigator.onLine

    // 1. Stale: show cached reviews immediately while Firestore revalidates.
    const cached = readCache(vendorId)
    if (cached.length > 0) {
      setReviews(cached)
      setIsStale(true)
      setLoading(false)
    } else {
      setReviews([])
      setIsStale(false)
      setLoading(!offlineNow)
    }
    setError(null)

    // 2. Revalidate: subscribe to live Firestore updates (single-field queries, no composite index).
    const reviewsRef = collection(db, 'reviews')
    const reviewsQuery = vendorId
      ? query(reviewsRef, where('vendorId', '==', vendorId))
      : query(reviewsRef, orderBy('updatedAt', 'desc'))

    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const fresh = snapshot.docs
          .map(normalizeReview)
          .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0))
        setReviews(fresh)
        setLoading(false)
        setIsStale(false)
        setError(null)
        writeCache(fresh, vendorId)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )

    // Clean up listener when vendorId, user, or component changes.
    return unsubscribe
  }, [user, authLoading, vendorId])

  async function saveReview({ vendorId: targetVendorId, vendorName, rating, comment, orderId = null }) {
    if (!user) {
      throw new Error('Please log in to submit a review.')
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('You are offline. Reconnect to the internet to save your review.')
    }

    const reviewId = buildReviewId(user.uid, targetVendorId)
    const ref = doc(db, 'reviews', reviewId)
    const cleanVendorName = (vendorName || targetVendorId).trim().slice(0, 120)
    const cleanComment = (comment ?? '').trim()
    const trimmedOrderId = orderId ? String(orderId).trim().slice(0, 64) : ''
    const cleanOrderId = trimmedOrderId || null
    const authorName = getAuthorName(user)

    const existing = await getDoc(ref)

    if (existing.exists()) {
      const rawPrevOrderId = existing.data()?.orderId
      const previousOrderId =
        typeof rawPrevOrderId === 'string' && rawPrevOrderId.trim()
          ? rawPrevOrderId.trim().slice(0, 64)
          : null
      await updateDoc(ref, {
        vendorName: cleanVendorName,
        rating: Number(rating),
        comment: cleanComment,
        authorName,
        orderId: cleanOrderId ?? previousOrderId,
        updatedAt: serverTimestamp(),
      })
      return { id: reviewId, mode: 'updated' }
    }

    await setDoc(ref, {
      vendorId: targetVendorId,
      vendorName: cleanVendorName,
      rating: Number(rating),
      comment: cleanComment,
      userId: user.uid,
      authorName,
      orderId: cleanOrderId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { id: reviewId, mode: 'created' }
  }

  async function deleteReview(reviewId) {
    if (!user) {
      throw new Error('Please log in to delete your review.')
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('You are offline. Reconnect to the internet to delete your review.')
    }

    await deleteDoc(doc(db, 'reviews', reviewId))
  }

  return { reviews, loading, isStale, isOffline, error, saveReview, deleteReview }
}
