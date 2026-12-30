// Feature: Order chat · owner 2419609
import { useEffect, useState } from 'react'
import {
  addDoc, collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, setDoc, where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

export const vendorEmail = (vendorId) => `vendor-${vendorId.split('-')[0]}@test.com`

// Orders are saved in localStorage only, so create the Firestore copy when a chat first opens.
export async function openChat(order, vendor, user) {
  const chatId = `${order.id}_${vendor.id}` // one chat per order per vendor
  const ref = doc(db, 'orders', chatId)
  const snap = await getDoc(ref).catch(() => null)
  if (!snap) throw new Error('You need to be online to start this chat.')
  if (!snap.exists()) {
    await setDoc(ref, {
      studentId: user.uid,
      studentName: user.displayName || 'Student',
      vendorId: vendor.id,
      vendorName: vendor.name,
      pickupTime: order.pickupTime,
      createdAt: serverTimestamp(),
    })
  }
  return chatId
}

// Vendor inbox: every chat for this shop
export function useVendorChats(vendorId) {
  const [chats, setChats] = useState([])
  useEffect(() => {
    if (!vendorId) return
    const q = query(collection(db, 'orders'), where('vendorId', '==', vendorId))
    return onSnapshot(q, (snap) => setChats(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
  }, [vendorId])
  return chats
}

// Network-First: live server data, with the last saved copy as the offline fallback
export function useMessages(chatId, user) {
  const key = `campuseats-chat-${user.uid}-${chatId}`
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? [] } catch { return [] }
  })
  const [error, setError] = useState('')

  useEffect(() => {
    const q = query(collection(db, 'orders', chatId, 'messages'), orderBy('createdAt'))
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          senderId: d.data().senderId,
          text: d.data().text,
          pending: d.metadata.hasPendingWrites,
        }))
        setMessages((prev) => {
          // Offline: keep the saved history and add anything new
          const next = snap.metadata.fromCache
            ? [...prev.filter((p) => !list.some((m) => m.id === p.id)), ...list]
            : list
          try {
            localStorage.setItem(key, JSON.stringify(next.filter((m) => !m.pending)))
          } catch { /* storage full */ }
          return next
        })
      },
      () => setError('You cannot open this chat.'),
    )
  }, [chatId, key])

  const send = (text) =>
    addDoc(collection(db, 'orders', chatId, 'messages'), {
      senderId: user.uid,
      text,
      createdAt: serverTimestamp(),
    })

  return { messages, error, send }
}