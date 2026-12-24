import { useState } from 'react'
import { useNavigate } from 'react-router'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase.js'
import { useCart } from '../hooks/useCart.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'

function CartPage() {
    const { cart, total, changeQty, removeFromCart, placeOrder } = useCart()
    const navigate = useNavigate()

    // 2411925 - promotions
    const [promoInput, setPromoInput] = useState('')
    const [appliedPromo, setAppliedPromo] = useState(null)
    const [promoError, setPromoError] = useState('')
    const [checkingPromo, setCheckingPromo] = useState(false)

    const discount = appliedPromo
        ? appliedPromo.discountType === 'percent'
            ? total * (appliedPromo.value / 100)
            : Math.min(appliedPromo.value, total)
        : 0
    const finalTotal = Math.max(0, total - discount)

    async function handleApplyPromo() {
        const cleanCode = promoInput.trim().toUpperCase()
        setPromoError('')
        if (!cleanCode) return
        setCheckingPromo(true)

        try {
            const q = query(
            collection(db, 'promos'),
            where('code', '==', cleanCode),
            where('isActive', '==', true)
            )
            const snap = await getDocs(q)
            if (snap.empty) {
            setAppliedPromo(null)
            setPromoError('Invalid or inactive promo code.')
            } else {
            const data = snap.docs[0].data()
            setAppliedPromo({ id: snap.docs[0].id, ...data })
            }
        } catch (err) {
            setPromoError(err.message)
        } finally {
            setCheckingPromo(false)
        }
    }

    function handlePlaceOrder(details) {
    placeOrder({
        ...details,
        promoCode: appliedPromo ? appliedPromo.code : null,
        discountAmount: discount,
        total: finalTotal,
    })
    navigate('/orders') // move to another page from code, not from a click on a link
    }

    function handlePlaceOrder(details) {
        placeOrder({
            ...details,
            promoCode: appliedPromo ? appliedPromo.code : null,
            discountAmount: discount,
            total: finalTotal,
        })
        navigate('/orders')
    }

    if (cart.length === 0) {
        return (
        <section>
            <h2 className="section-title">Your cart</h2>
            <p className="muted">Your cart is empty. Pick something from a menu first.</p>
        </section>
        )
    }

    return (
        <section>
        <h2 className="section-title">Your cart</h2>
        <div className="cart-layout">
            <div className="card">
            <ul className="cart-list">
                {cart.map((line) => (
                <CartItem key={line.item.id} line={line} onChangeQty={changeQty} onRemove={removeFromCart} />
                ))}
            </ul>

            {/* Applying discounts with promo codes */}
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. SAVE10)"
                />
                <button
                    type="button"
                    className="btn"
                    onClick={handleApplyPromo}
                    disabled={checkingPromo}
                >
                    {checkingPromo ? 'Checking...' : 'Apply'}
                </button>
            </div>
            {promoError && <p style={{ color: 'red', fontSize: '0.85rem' }}>{promoError}</p>}
            {appliedPromo && (
            <p style={{ color: 'green', fontSize: '0.85rem' }}>
                Applied <strong>{appliedPromo.code}</strong> (-RM {discount.toFixed(2)})
                <button
                    type="button"
                    className = "btn-danger"
                    onClick={() => {
                        setAppliedPromo(null)
                        setPromoInput('')
                    }}
                    style={{ marginLeft: '0.5rem' }}
                >
                    Remove
                </button>
            </p>
            )}

            {/* Shows the discounted price */}
            <p className="cart-total">
            {appliedPromo ? (
                <>
                <span style={{ textDecoration: 'line-through', opacity: 0.6, marginRight: '0.5rem' }}>
                    RM {total.toFixed(2)}
                </span>
                Total: RM {finalTotal.toFixed(2)}
                </>
            ) : (
                <>Total: RM {total.toFixed(2)}</>
            )}
            </p>

            </div>
            <CheckoutForm onPlaceOrder={handlePlaceOrder} />
        </div>
        </section>
    )
}

export default CartPage
