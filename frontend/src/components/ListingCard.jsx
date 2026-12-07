import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ListingCard({ listing }) {
  const { user, toggleWishlist } = useAuth();
  const liked = user?.wishlist?.some((id) => (id._id || id) === listing._id);

  const onHeart = (e) => {
    e.preventDefault(); // don't follow the card link
    if (!user) return alert('Please log in to save favourites');
    toggleWishlist(listing._id);
  };

  return (
    <Link to={`/listings/${listing._id}`} className="listing-card">
      <img src={listing.images?.[0] || 'https://placehold.co/600x540?text=ComeNStay'} alt={listing.title} loading="lazy" />
      <button className={`heart ${liked ? 'on' : ''}`} onClick={onHeart} aria-label="Save">
        {liked ? '♥' : '♡'}
      </button>
      <h3>{listing.title}</h3>
      <div className="row muted">
        <span>{listing.city}, {listing.country}</span>
        <span>{listing.numReviews ? `★ ${listing.avgRating}` : 'New'}</span>
      </div>
      <div><strong>₹{listing.pricePerNight.toLocaleString('en-IN')}</strong> <span className="muted">/ night</span></div>
    </Link>
  );
}
