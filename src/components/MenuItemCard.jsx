// Feature: Favourites · owner 2418733
// MenuItemCard gets one item through props and reports clicks upward through onAdd.
import FavouriteButton from '../features/favourites/FavouriteButton.jsx'

function MenuItemCard({
  item,
  vendor,
  onAdd,
  isFav,
  favDisabled,
  onToggleFavourite,
  user,
}) {
  return (
    <article className="card menu-card">
      <div className="menu-card-top">
        <div className="thumb" aria-hidden="true">
          {item.name.charAt(0)}
        </div>
        {vendor && user && (
          <FavouriteButton
            isFav={isFav}
            disabled={favDisabled}
            onClick={() => onToggleFavourite(item, vendor)}
          />
        )}
      </div>
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
           <button
        className="btn"
        disabled={!item.available}
        onClick={() => onAdd({ ...item, vendorId: vendor?.id ?? '', vendorName: vendor?.name ?? '' })}
      >
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

export default MenuItemCard