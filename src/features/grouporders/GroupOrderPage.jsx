// Feature: Group orders · owner 2418547
// Displays a group order, allowing members to join, add or remove items, and submit the order.
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useVendors } from '../../hooks/useVendors.js'
import { useGroupOrder } from './useGroupOrders.js'

function GroupOrderPage() {
  const { id } = useParams()
  const { user, group, items, error, join, addItem, removeItem, submit } = useGroupOrder(id)
  const { vendors } = useVendors()
  const [message, setMessage] = useState('')

  // Runs a Firestore action and shows the error if it fails
  async function run(action) {
    setMessage('')
    try {
      await action()
    } catch (err) {
      setMessage(err.message)
    }
  }

  if (error) {
    return (
      <section>
        <h2 className="section-title">Join this group order</h2>
        <p className="muted">Only members can see this order.</p>
        <button className="btn" onClick={() => run(join)}>Join group</button>
        {message && <p className="field-error">Could not join. The link may be wrong or the order is closed.</p>}
      </section>
    )
  }
  if (!group) return <p className="muted">Loading group order...</p>

  const isOpen = group.status === 'open'
  const isCreator = group.creatorId === user.uid
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const menu = vendors.find((v) => v.id === group.vendorId)?.menu ?? []

  return (
    <section>
      <p><Link to="/groups">← All group orders</Link></p>
      <h2 className="section-title">{group.name}</h2>
      <p className="muted">
        {group.vendorName} · Pickup {group.pickupTime} · {group.memberIds.length} member(s) · {group.status}
      </p>
      {isOpen && (
        <button className="link" onClick={() => run(() => navigator.clipboard.writeText(window.location.href))}>
          Copy invite link
        </button>
      )}
      {message && <p className="field-error">{message}</p>}

      <div className="card">
        <h3>Order so far</h3>
        {items.length === 0 && <p className="muted">No items yet.</p>}
        <ul className="cart-list">
          {items.map((i) => (
            <li key={i.id}>
              {i.userName}: {i.qty}× {i.name} (RM {(i.price * i.qty).toFixed(2)}){' '}
              {isOpen && (i.userId === user.uid || isCreator) && (
                <button className="link" onClick={() => run(() => removeItem(i.id))}>Remove</button>
              )}
            </li>
          ))}
        </ul>
        <p className="cart-total">Total: RM {total.toFixed(2)}</p>
        {isOpen && isCreator && (
          <button
            className="btn"
            disabled={items.length === 0}
            onClick={() => window.confirm(`Submit and pay RM ${total.toFixed(2)}?`) && run(submit)}
          >
            Submit and pay
          </button>
        )}
        {!isOpen && <p className="muted">Submitted. The group creator pays for this order.</p>}
      </div>

      {isOpen && (
        <div className="grid">
          {menu.map((item) => (
            <article key={item.id} className="card menu-card">
              <h3>{item.name}</h3>
              <p className="price">RM {item.price.toFixed(2)}</p>
              <button className="btn" disabled={!item.available} onClick={() => run(() => addItem(item))}>
                {item.available ? 'Add to group' : 'Sold out'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default GroupOrderPage
