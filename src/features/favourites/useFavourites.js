// Feature: Favourites · owner 2418733
// Lets a student heart a shop and see their favourited shops.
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
    // Not signed in: no listener, empty list
    if (!user) {
      setFavourites([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const ref = collection(db, 'users', user.uid, 'favourites')

    // onSnapshot returns an unsubscribe function
    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        setFavourites(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )

    // React calls this when user changes or component unmounts
    return unsubscribe
  }, [user])

  async function toggleFavourite(shop) {
    if (!user) return

    // Doc id = shop id, so one doc per user per shop — cannot duplicate
    const ref = doc(db, 'users', user.uid, 'favourites', shop.id)
    const isFav = favourites.some((f) => f.id === shop.id)

    if (isFav) {
      await deleteDoc(ref)
    } else {
      await setDoc(ref, {
        shopId: shop.id,
        name: shop.name,
        location: shop.location ?? '',
        addedAt: serverTimestamp(),
      })
    }
  }

  return { favourites, loading, error, toggleFavourite }
}