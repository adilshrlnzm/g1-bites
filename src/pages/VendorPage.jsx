import { Link, useParams } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import FavouriteButton from '../features/favourites/FavouriteButton.jsx'
import VendorReviews from '../features/reviews/VendorReviews.jsx'

// The :id part of /vendor/:id arrives through useParams().
function VendorPage() {
  const { id } = useParams()
  const { vendors, loading, error, reload } = useVendors()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const vendor = vendors.find((v) => v.id === id)
  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">There is no vendor called “{id}”. <Link to="/">Back to vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <div className="vendor-header">
        <div>
          <h2 className="section-title">{vendor.name}</h2>
          <p className="muted">{vendor.location} · {vendor.openHours}</p>
        </div>
        <FavouriteButton vendor={vendor} />
      </div>
      <MenuList items={vendor.menu} />
      <VendorReviews vendor={vendor} />
    </section>
  )
}

export default VendorPage