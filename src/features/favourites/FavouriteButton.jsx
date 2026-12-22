// Feature: Favourites · owner 2418733
// Heart button that toggles a menu item in the signed-in user's favourites.
function FavouriteButton({ isFav, disabled, onClick }) {
  return (
    <button
      type="button"
      className={isFav ? 'fav-btn active' : 'fav-btn'}
      disabled={disabled}
      onClick={onClick}
      aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
      title={isFav ? 'Remove from favourites' : 'Add to favourites'}
    >
      {isFav ? '♥' : '♡'}
    </button>
  )
}

export default FavouriteButton