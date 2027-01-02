// Feature: Order chat · owner 2419609
import { useEffect, useState } from 'react'

// Fixed quick replies. The service worker serves them Stale-While-Revalidate.
export function useOrderChatData() {
  const [quickReplies, setQuickReplies] = useState({ student: [], vendor: [] })

  useEffect(() => {
    fetch('/data/order-chat.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then(setQuickReplies)
      .catch(() => { /* quick replies are optional: typing still works */ })
  }, [])

  return quickReplies
}