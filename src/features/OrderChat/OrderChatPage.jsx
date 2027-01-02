// Feature: Order chat · owner 2419609
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useVendors } from '../../hooks/useVendors.js'
import { openChat, useMyOrders, useVendorChats, vendorEmail } from './useOrderChat.js'

function OrderChatPage() {
  const { user } = useAuth()
  const { orders, fromCache: ordersCached, error: ordersError } = useMyOrders(user.uid)
  const { vendors } = useVendors()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const myShop = vendors.find((v) => vendorEmail(v.id) === user.email)
  const { chats: vendorChats, fromCache: chatsCached, error: chatsError } = useVendorChats(myShop?.id)

  function start(order, vendor) {
    setError('')
    const { chatId, saved } = openChat(order, vendor, user)
    saved.catch(() => alert('Chat could not be created.'))
    navigate(`/OrderChat/${encodeURIComponent(chatId)}`)
  }

  if (myShop) {
    return (
      <section>
        <h2 className="section-title">{myShop.name} · customer chats</h2>
        {chatsError && <p className="field-error" role="alert">{chatsError}</p>}
        {chatsCached && <p className="muted" role="status">Saved copy from your last visit.</p>}
        {vendorChats.length === 0 && <p className="muted">No chats yet.</p>}
        {vendorChats.map((c) => (
          <p key={c.id} className="card">
            <Link to={`/OrderChat/${encodeURIComponent(c.id)}`}>
              {c.studentName} · pickup {c.pickupTime}
            </Link>
            {c.pending && <small> Waiting to send</small>}
          </p>
        ))}
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Order chat</h2>
      {(error || ordersError) && <p className="field-error" role="alert">{error || ordersError}</p>}
      {ordersCached && <p className="muted" role="status">Saved copy from your last visit.</p>}
      {orders.length === 0 && <p className="muted">Place an order first, then you can chat.</p>}
      {orders.map((order) => (
        <div key={order.id} className="card">
          <p className="muted">{order.lines.map((l) => `${l.qty}× ${l.item.name}`).join(', ')}</p>
          {vendors
            .filter((v) => v.menu.some((m) => order.lines.some((l) => l.item.id === m.id)))
            .map((v) => (
              <button key={v.id} type="button" className="btn" onClick={() => start(order, v)}>
                Chat with {v.name}
              </button>
            ))}
        </div>
      ))}
    </section>
  )
}

export default OrderChatPage