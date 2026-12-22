// Feature: Group orders · owner 2418547
// Provides Firestore functions and real-time listeners for creating, 
// joining, managing, and submitting group orders.
import { useEffect, useState } from 'react'
import {
  addDoc, arrayUnion, collection, deleteDoc, doc, increment,
  onSnapshot, query, serverTimestamp, setDoc, updateDoc, where,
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

  useEffect(() => {
    const q = query(collection(db, 'grouporders'), where('memberIds', 'array-contains', user.uid))
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => (b.createdAt?.seconds ?? Infinity) - (a.createdAt?.seconds ?? Infinity))
        setGroups(list)
        setLoading(false)
      },
      (err) => { setError(err.message); setLoading(false) },
    )
  }, [user.uid])

  async function createGroup({ name, pickupTime, vendor }) {
    const ref = await addDoc(collection(db, 'grouporders'), {
      name,
      pickupTime,
      vendorId: vendor.id,
      vendorName: vendor.name,
      creatorId: user.uid,
      memberIds: [user.uid],
      status: 'open',
      createdAt: serverTimestamp(),
    })
    return ref.id
  }

  return { groups, loading, error, createGroup }
}

// One group order and its items (live)
export function useGroupOrder(groupId) {
  const { user } = useAuth()
  const [group, setGroup] = useState(null)
  const [items, setItems] = useState([])
  const [error, setError] = useState(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    setError(null)
    const onError = (err) => setError(err.code)
    const stopGroup = onSnapshot(
      doc(db, 'grouporders', groupId),
      (snap) => setGroup({ id: snap.id, ...snap.data() }),
      onError,
    )
    const stopItems = onSnapshot(
      collection(db, 'grouporders', groupId, 'items'),
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      onError,
    )
    return () => { stopGroup(); stopItems() }
  }, [groupId, user.uid, retry])

  async function join() {
    await updateDoc(doc(db, 'grouporders', groupId), { memberIds: arrayUnion(user.uid) })
    setRetry((n) => n + 1) // listen again, now as a member
  }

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
      { merge: true },
    )
  }

  const removeItem = (docId) => deleteDoc(doc(db, 'grouporders', groupId, 'items', docId))

  const submit = () =>
    updateDoc(doc(db, 'grouporders', groupId), { status: 'submitted', submittedAt: serverTimestamp() })

  return { user, group, items, error, join, addItem, removeItem, submit }
}