
// Feature: Group orders · owner 2418547
// Provides Firestore functions and real-time listeners for creating,
// joining, managing, and submitting group orders.

import { useEffect, useState } from 'react'
import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'
import { useAuth } from '../../hooks/useAuth.js'

const nameOf = (user) => user.displayName || user.email

// All group orders I belong to (live)
export function useMyGroups() {
  const { user } = useAuth()

  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [fromCache, setFromCache] = useState(false)

  useEffect(() => {
    const q = query(
      collection(db, 'grouporders'),
      where('memberIds', 'array-contains', user.uid)
    )

    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          pending: d.metadata.hasPendingWrites,
        }))

        list.sort(
          (a, b) =>
            (b.createdAt?.seconds ?? Infinity) -
            (a.createdAt?.seconds ?? Infinity)
        )

        setGroups(list)
        setFromCache(snap.metadata.fromCache)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )
  }, [user.uid])

  // Create a group order without waiting for the server.
  function createGroup({ name, pickupTime, vendor }) {
    const ref = doc(collection(db, 'grouporders'))

    setDoc(ref, {
      name,
      pickupTime,
      vendorId: vendor.id,
      vendorName: vendor.name,
      creatorId: user.uid,
      memberIds: [user.uid],
      status: 'open',
      createdAt: serverTimestamp(),
    }).catch((err) => {
      console.error('Could not create group:', err)
    })

    return ref.id
  }

  return {
    groups,
    loading,
    error,
    fromCache,
    createGroup,
  }
}

// One group order and its items (live)
export function useGroupOrder(groupId) {
  const { user } = useAuth()

  const [group, setGroup] = useState(null)
  const [items, setItems] = useState([])
  const [error, setError] = useState(null)
  const [retry, setRetry] = useState(0)
  const [groupFromCache, setGroupFromCache] = useState(false)
  const [itemsFromCache, setItemsFromCache] = useState(false)

  useEffect(() => {
    setError(null)

    const onError = (err) => setError(err.code)

    const stopGroup = onSnapshot(
      doc(db, 'grouporders', groupId),
      { includeMetadataChanges: true },
      (snap) => {
        if (snap.exists()) {
          setGroup({
            id: snap.id,
            ...snap.data(),
            pending: snap.metadata.hasPendingWrites,
          })
        } else {
          setGroup(null)
        }

        setGroupFromCache(snap.metadata.fromCache)
      },
      onError
    )

    const stopItems = onSnapshot(
      collection(db, 'grouporders', groupId, 'items'),
      { includeMetadataChanges: true },
      (snap) => {
        setItems(
          snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
            pending: d.metadata.hasPendingWrites,
          }))
        )

        setItemsFromCache(snap.metadata.fromCache)
      },
      onError
    )

    return () => {
      stopGroup()
      stopItems()
    }
  }, [groupId, user.uid, retry])

  // Join an existing group.
  async function join() {
    await updateDoc(
      doc(db, 'grouporders', groupId),
      { memberIds: arrayUnion(user.uid) }
    )

    setRetry((n) => n + 1)
  }

  // Add an item. Firestore updates its local cache immediately.
  function addItem(item) {
    return setDoc(
      doc(db, 'grouporders', groupId, 'items', `${user.uid}_${item.id}`),
      {
        userId: user.uid,
        userName: nameOf(user),
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty: increment(1),
      },
      { merge: true }
    )
  }

  // Remove an item.
  function removeItem(docId) {
    return deleteDoc(
      doc(db, 'grouporders', groupId, 'items', docId)
    )
  }

  // Submit the group order.
  function submit() {
    return updateDoc(
      doc(db, 'grouporders', groupId),
      {
        status: 'submitted',
        submittedAt: serverTimestamp(),
      }
    )
  }

  return {
    user,
    group,
    items,
    error,
    groupFromCache,
    itemsFromCache,
    join,
    addItem,
    removeItem,
    submit,
  }
}
