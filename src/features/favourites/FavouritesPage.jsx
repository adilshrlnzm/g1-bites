// Feature: Favourites · owner 2418733
// Lists saved menu items and lets the student reorder them fast.
import { Link } from 'react-router'
import { useFavourites } from './useFavourites.js'
import { useCart } from '../../hooks/useCart.js'
import FavouriteButton from './FavouriteButton.jsx'

function FavouritesPage() {
  const { favourites, loading, error, toggleFavourite } = useFavourites()
  const { addToCart } = useCart()

  if (loading) return <p className="muted">Loading favourites...</p>
  if (error) return <p className="field-error">Could not load favourites: {error}</p>

  if (favourites.length === 0) {
    return (
      <section>
        <h2 className="section-title">My favourites</h2>
        <p className="muted">No favourite items yet. <Link to="/">Browse vendors</Link></p>
      </section>
    )
  }

    function handleReorder(fav) {
    addToCart({
      id: fav.itemId,
      name: fav.name,
      description: fav.description ?? '',
      price: fav.price,
      category: fav.category ?? '',
      available: true,
      vendorId: fav.vendorId,
      vendorName: fav.vendorName,
    })
  }

  function handleToggle(fav) {
    const ok = window.confirm(`Remove "${fav.name}" from favourites?`)
    if (!ok) return

    toggleFavourite(
      {
        id: fav.itemId,
        name: fav.name,
        description: fav.description ?? '',
        price: fav.price,
        category: fav.category ?? '',
      },
      {
        id: fav.vendorId,
        name: fav.vendorName,
      }
    )
  }

  return (
    <section>
      <h2 className="section-title">My favourites</h2>
      <div className="grid">
        {favourites.map((fav) => (
          <article key={fav.id} className="card menu-card">
            <div className="menu-card-top">
              <div className="thumb" aria-hidden="true">
                {fav.name.charAt(0)}
              </div>
              <FavouriteButton
                isFav={true}
                disabled={loading}
                onClick={() => handleToggle(fav)}
              />
            </div>
            <p className="tag">{fav.category}</p>
            <h3>{fav.name}</h3>
            <p className="muted">{fav.description}</p>
            <p className="muted">
              From: <Link to={`/vendor/${fav.vendorId}`}>{fav.vendorName}</Link>
            </p>
            <p className="price">RM {fav.price.toFixed(2)}</p>
            <button className="btn" onClick={() => handleReorder(fav)}>
              Add to cart
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

export default FavouritesPage