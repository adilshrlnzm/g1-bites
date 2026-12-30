import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { db } from '../firebase.js'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { useAuth } from '../hooks/useAuth.js'
import OrderReviewLinks, { useOrderReviewData } from '../features/reviews/OrderReviewLinks.jsx'

function OrdersPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const reviewData = useOrderReviewData()

  useEffect(() => {
    if (!user) {
      setOrders([])
      setLoading(false)
      return
    }

    const q = query(collection(db, 'orders'), where('userId', '==', user.uid))

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs
          .map((d) => {
            const data = d.data()
            return {
              id: d.id,
              ...data,
              createdAt: data.createdAt?.toDate?.().toISOString() ?? data.createdAt,
            }
          })
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))

        setOrders(rows)
        setError('')
        setLoading(false)
      },
      (err) => {
        console.error(err)
        setError(err.message)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [user])

  if (loading) return <p className="muted">Loading orders...</p>
  if (error) return <section><h2 className="section-title">My orders</h2><p className="field-error">Could not load orders: {error}</p></section>

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">No orders yet. <Link to="/">Browse vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My orders</h2>
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              Pickup {order.pickupTime} · Mahallah {order.mahallah}
            </p>
            <p className="muted">
              {order.lines.map((l) => `${l.qty}× ${l.item.name}`).join(', ')}
            </p>
            <p className="price">RM {order.total.toFixed(2)}</p>
            {order.promoCode && (
                <p className="muted">
                    Promo: <strong>{order.promoCode}</strong> (-RM {order.discountAmount.toFixed(2)})
                </p>
            )}
            <OrderReviewLinks order={order} reviewData={reviewData} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default OrdersPage