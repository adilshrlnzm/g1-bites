// Feature: Favourites · owner 2418733
// Lists the signed-in user's favourited shops.
import { Link } from 'react-router'
import { useFavourites } from './useFavourites.js'

function FavouritesPage() {
  const { favourites, loading, error } = useFavourites()

  if (loading) return <p className="muted">Loading favourites...</p>
  if (error) return <p className="field-error">Could not load favourites: {error}</p>

  if (favourites.length === 0) {
    return (
      <section>
        <h2 className="section-title">My favourites</h2>
        <p className="muted">No favourites yet. <Link to="/">Browse vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My favourites</h2>
      <div className="vendor-grid">
        {favourites.map((fav) => (
          <Link key={fav.id} to={`/vendor/${fav.shopId}`} className="card vendor-card">
            <div className="thumb" aria-hidden="true">
              {fav.name.charAt(0)}
            </div>
            <div>
              <h3>{fav.name}</h3>
              <p className="muted">{fav.location}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default FavouritesPage