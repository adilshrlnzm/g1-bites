import { Link } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import OrderReviewLinks, { useOrderReviewData } from '../features/reviews/OrderReviewLinks.jsx'

function OrdersPage() {
  const { orders } = useCart()
  const reviewData = useOrderReviewData()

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
