// Feature: Favourites · owner 2418733
// Lets a student save favourite menu items and reorder them fast.
import { useEffect, useState } from 'react'
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../../firebase.js'
import { useAuth } from '../../hooks/useAuth.js'

export function useFavourites() {
  const { user } = useAuth()
  const [favourites, setFavourites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) {
      setFavourites([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const ref = collection(db, 'users', user.uid, 'favourites')
    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        const rows = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((f) => f.itemId)
        setFavourites(rows)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [user])

  async function toggleFavourite(item, vendor) {
    if (!user) return

    const ref = doc(db, 'users', user.uid, 'favourites', item.id)
    const isFav = favourites.some((f) => f.id === item.id)

    if (isFav) {
      await deleteDoc(ref)
    } else {
      await setDoc(ref, {
        itemId: item.id,
        name: item.name,
        description: item.description ?? '',
        price: item.price,
        category: item.category ?? '',
        vendorId: vendor.id,
        vendorName: vendor.name,
        addedAt: serverTimestamp(),
      })
    }
  }

  return { favourites, loading, error, toggleFavourite, user }
}