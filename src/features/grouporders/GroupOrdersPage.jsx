
// Feature: Group orders · owner 2418547
// Displays the user's group orders and provides a form to create a new group order.

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useVendors } from '../../hooks/useVendors.js'
import { useMyGroups } from './useGroupOrders.js'

function GroupOrdersPage() {
  const { groups, loading, error, fromCache, createGroup } = useMyGroups()
  const { vendors } = useVendors()
  const navigate = useNavigate()
  const [values, setValues] = useState({
    name: '',
    vendorId: '',
    pickupTime: '',
  })
  const [formError, setFormError] = useState('')
  const [groupInfo, setGroupInfo] = useState(null)

useEffect(() => {
  fetch('/data/group-orders.json')
    .then((response) => {
      if (!response.ok) {
        throw new Error('Could not load group order information.')
      }

      return response.json()
    })
    .then((data) => setGroupInfo(data))
    .catch((err) => console.error(err))
}, [])

  function handleChange(e) {
    const { name, value } = e.target

    setValues((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    const vendor = vendors.find((v) => v.id === values.vendorId)
    const name = values.name.trim()

    if (name.length < 3 || !vendor) {
      return setFormError(
        'Enter a group name (3+ characters) and choose a vendor.'
      )
    }

    if (
      !values.pickupTime ||
      values.pickupTime < '07:00' ||
      values.pickupTime > '22:00'
    ) {
      return setFormError(
        'Pickup must be between 7:00 am and 10:00 pm.'
      )
    }

    try {
      const id = createGroup({
        name,
        vendor,
        pickupTime: values.pickupTime,
      })

      navigate(`/groups/${id}`)
    } catch (err) {
      setFormError(err.message)
    }
  }

  return (
    <section>
      <h2 className="section-title">Group orders</h2>
      {groupInfo && (
  <div className="card">
    <h3>Group Order Tips</h3>

    <ul>
      {groupInfo.tips.map((tip, index) => (
        <li key={index}>{tip}</li>
      ))}
    </ul>

    <h3>Order Status</h3>

    <p>
      <strong>Open:</strong> {groupInfo.statuses.open}
    </p>

    <p>
      <strong>Submitted:</strong> {groupInfo.statuses.submitted}
    </p>
  </div>
)}
      {fromCache && (
        <p className="muted">Saved copy from your last visit.</p>
      )}

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <h3>Start a group order</h3>

        <label htmlFor="name">Floor or club name</label>
        <input
          id="name"
          name="name"
          maxLength={60}
          value={values.name}
          onChange={handleChange}
        />

        <label htmlFor="vendorId">Vendor</label>
        <select
          id="vendorId"
          name="vendorId"
          value={values.vendorId}
          onChange={handleChange}
        >
          <option value="">Select…</option>

          {vendors.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>

        <label htmlFor="pickupTime">Pickup time</label>
        <input
          id="pickupTime"
          name="pickupTime"
          type="time"
          value={values.pickupTime}
          onChange={handleChange}
        />

        {formError && (
          <p className="field-error">{formError}</p>
        )}

        <button type="submit" className="btn">
          Create group
        </button>
      </form>

      {error && (
        <p className="field-error">
          Could not load groups: {error}
        </p>
      )}

      {loading && (
        <p className="muted">Loading group orders...</p>
      )}

      {!loading && groups.length === 0 && (
        <p className="muted">
          You're not in any group orders yet.
        </p>
      )}

      <ul className="order-list">
        {groups.map((g) => (
          <li key={g.id} className="card">
            <p className="cart-name">
              <Link to={`/groups/${g.id}`}>
                {g.name}
              </Link>
            </p>

            <p className="muted">
              {g.vendorName} · Pickup {g.pickupTime} ·{' '}
              {(g.memberIds ?? []).length} member(s) · {g.status}

              {g.pending && (
                <span> · Waiting to send</span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default GroupOrdersPage
