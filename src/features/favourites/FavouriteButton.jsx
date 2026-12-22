// Feature: Favourites · owner 2418733
// Heart button that toggles a shop in the signed-in user's favourites.
import { useAuth } from '../../hooks/useAuth.js'
import { useFavourites } from './useFavourites.js'

function FavouriteButton({ vendor }) {
  const { user } = useAuth()
  const { favourites, loading, toggleFavourite } = useFavourites()

  if (!user) return null   // hide when signed out

  const isFav = favourites.some((f) => f.id === vendor.id)

  return (
    <button
      type="button"
      className={isFav ? 'fav-btn active' : 'fav-btn'}
      disabled={loading}
      onClick={() => toggleFavourite(vendor)}
      aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
    >
      {isFav ? '♥ Favourited' : '♡ Favourite'}
    </button>
  )
}

export default FavouriteButton