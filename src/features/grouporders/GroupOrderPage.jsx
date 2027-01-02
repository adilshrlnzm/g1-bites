
// Feature: Group orders · owner 2418547
// Displays a group order, allowing members to join, add or remove items, and submit the order.

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useVendors } from '../../hooks/useVendors.js'
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'
import { useGroupOrder } from './useGroupOrders.js'

function GroupOrderPage() {
  const { id } = useParams()

  const {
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
  } = useGroupOrder(id)

  const { vendors } = useVendors()
  const isOnline = useOnlineStatus()
  const [message, setMessage] = useState('')

  // Runs a Firestore action without blocking the UI while offline.
  function run(action) {
    setMessage('')

    try {
      Promise.resolve(action()).catch((err) => {
        setMessage(err.message)
      })
    } catch (err) {
      setMessage(err.message)
    }
  }

  // Display the join option when the user is not a group member.
  if (error) {
    return (
      <section>
        <h2 className="section-title">Join this group order</h2>
        <p className="muted">Only members can see this order.</p>

        <button
          className="btn"
          disabled={!isOnline}
          onClick={() => run(join)}
        >
          Join group
        </button>

        {!isOnline && (
          <p className="muted">
            Connect to the internet to join this group.
          </p>
        )}

        {message && (
          <p className="field-error">
            Could not join. The link may be wrong or the order is closed.
          </p>
        )}
      </section>
    )
  }

  if (!group) {
    return <p className="muted">Loading group order...</p>
  }

  const isOpen = group.status === 'open'
  const isCreator = group.creatorId === user.uid
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const menu = vendors.find((vendor) => vendor.id === group.vendorId)?.menu ?? []

  return (
    <section>
      <p>
        <Link to="/groups">← All group orders</Link>
      </p>

      <h2 className="section-title">{group.name}</h2>

      <p className="muted">
        {group.vendorName} · Pickup {group.pickupTime} ·{' '}
        {(group.memberIds ?? []).length} member(s) · {group.status}
      </p>

      {(groupFromCache || itemsFromCache) && (
        <p className="muted">Saved copy from your last visit.</p>
      )}

      {isOpen && (
        <button
          className="link"
          onClick={() => run(() => navigator.clipboard.writeText(window.location.href))}
        >
          Copy invite link
        </button>
      )}

      {message && <p className="field-error">{message}</p>}

      {/* Group order summary */}
      <div className="card">
        <h3>Order so far</h3>

        {items.length === 0 && (
          <p className="muted">No items yet.</p>
        )}

        <ul className="cart-list">
          {items.map((item) => (
            <li key={item.id}>
              {item.userName}: {item.qty}× {item.name} (RM{' '}
              {(item.price * item.qty).toFixed(2)}){' '}

              {item.pending && (
                <span className="muted">· Waiting to send</span>
              )}

              {isOpen && (item.userId === user.uid || isCreator) && (
                <button
                  className="link"
                  onClick={() => run(() => removeItem(item.id))}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>

        <p className="cart-total">Total: RM {total.toFixed(2)}</p>

        {isOpen && isCreator && (
          <>
            <button
              className="btn"
              disabled={!isOnline || items.length === 0}
              onClick={() =>
                window.confirm(`Submit and pay RM ${total.toFixed(2)}?`) &&
                run(submit)
              }
            >
              Submit and pay
            </button>

            {!isOnline && (
              <p className="muted">
                Connect to the internet to submit this order.
              </p>
            )}
          </>
        )}

        {!isOpen && (
          <p className="muted">
            Submitted. The group creator pays for this order.
          </p>
        )}
      </div>

      {/* Available menu items */}
      {isOpen && (
        <div className="grid">
          {menu.map((item) => (
            <article key={item.id} className="card menu-card">
              <h3>{item.name}</h3>
              <p className="price">RM {item.price.toFixed(2)}</p>

              <button
                className="btn"
                disabled={!item.available}
                onClick={() => run(() => addItem(item))}
              >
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
