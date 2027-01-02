// Feature: Order chat · owner 2419609
import { useEffect, useState } from 'react'
import {
  addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

export const vendorEmail = (vendorId) => `vendor-${vendorId.split('-')[0]}@test.com`

// One chat per student, order and vendor. Not awaited, so it also works offline.
export function openChat(order, vendor, user) {
  const chatId = `${user.uid}_${order.id}_${vendor.id}`
  const saved = setDoc(doc(db, 'orderChats', chatId), {
    studentId: user.uid,
    studentName: user.displayName || 'Student',
    vendorId: vendor.id,
    vendorName: vendor.name,
    pickupTime: order.pickupTime,
  })
  return { chatId, saved }
}

// The student's orders, read from Firestore
export function useMyOrders(uid) {
  const [orders, setOrders] = useState([])
  const [fromCache, setFromCache] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const q = query(collection(db, 'orders'), where('userId', '==', uid))
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        setFromCache(snap.metadata.fromCache)
        setOrders(
          snap.docs
            .map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }))
            .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)),
        )
      },
      () => setError('Could not load your orders.'),
    )
  }, [uid])
  return { orders, fromCache, error }
}

// Vendor inbox: every chat for this shop
export function useVendorChats(vendorId) {
  const [chats, setChats] = useState([])
  const [fromCache, setFromCache] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!vendorId) return
    const q = query(collection(db, 'orderChats'), where('vendorId', '==', vendorId))
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        setFromCache(snap.metadata.fromCache)
        setChats(snap.docs.map((d) => ({
          id: d.id, ...d.data(), pending: d.metadata.hasPendingWrites,
        })))
      },
      () => setError('Could not load chats.'),
    )
  }, [vendorId])
  return { chats, fromCache, error }
}

export function useMessages(chatId, user) {
  const [messages, setMessages] = useState([])
  const [fromCache, setFromCache] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const q = query(collection(db, 'orderChats', chatId, 'messages'), orderBy('createdAt'))
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        setFromCache(snap.metadata.fromCache)
        setMessages(snap.docs.map((d) => ({
          id: d.id,
          senderId: d.data().senderId,
          text: d.data().text,
          pending: d.metadata.hasPendingWrites,
        })))
      },
      () => setError('You cannot open this chat.'),
    )
  }, [chatId])

  const send = (text) =>
    addDoc(collection(db, 'orderChats', chatId, 'messages'), {
      senderId: user.uid,
      text,
      createdAt: serverTimestamp(),
    })

  return { messages, fromCache, error, send }
}