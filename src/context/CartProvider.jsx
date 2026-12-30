import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useAuth } from '../hooks/useAuth.js'
import { db } from '../firebase.js'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'

// CartProvider owns the cart and the orders, and shares them with every component below it.
// No more passing cart props through Header, pages and lists (prop drilling).
export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])
  const [orders, setOrders] = useLocalStorage('campuseats-orders', [])

  function addToCart(item) {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id)
      if (existing) {
        return prev.map((line) => (line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line))
      }
      return [...prev, { item, qty: 1 }]
    })
  }

  function changeQty(itemId, delta) {
    setCart((prev) =>
      prev
        .map((line) => (line.item.id === itemId ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0),
    )
  }

  function removeFromCart(itemId) {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId))
  }

  async function placeOrder(details) {
    const orderId = `ord-${Date.now()}`
    const subtotal = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)
    const total = details.total ?? subtotal

    const order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      ...details,
      lines: cart,
      total,
    }

    if (user) {
      await setDoc(doc(db, 'orders', orderId), {
        userId: user.uid,
        ...details,
        lines: cart,
        total,
        createdAt: serverTimestamp(),
      })
    }

    // Keep a local copy as fallback / offline cache
    setOrders((prev) => [order, ...prev])
    setCart([])
    return order
  }

  const count = cart.reduce((sum, line) => sum + line.qty, 0)
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)

  const value = { cart, orders, count, total, addToCart, changeQty, removeFromCart, placeOrder }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}