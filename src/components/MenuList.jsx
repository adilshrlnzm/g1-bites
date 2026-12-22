import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'

// MenuList gets addToCart from context instead of an onAdd prop.
function MenuList({
  items,
  vendor,
  favourites = [],
  favDisabled = false,
  onToggleFavourite,
  user,
}) {
  const { addToCart } = useCart()

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          vendor={vendor}
          onAdd={addToCart}
          isFav={favourites.some((f) => f.id === item.id)}
          favDisabled={favDisabled}
          onToggleFavourite={onToggleFavourite}
          user={user}
        />
      ))}
    </div>
  )
}

export default MenuList