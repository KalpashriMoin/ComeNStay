import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StarRating from '../components/StarRating.jsx';

const today = () => new Date().toISOString().split('T')[0];

export default function ListingDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [booked, setBooked] = useState([]);
  const [error, setError] = useState('');
  const [bk, setBk] = useState({ checkIn: '', checkOut: '', guests: 1 });
  const [bkMsg, setBkMsg] = useState({ type: '', text: '' });
  const [rv, setRv] = useState({ rating: 5, comment: '' });
  const [rvMsg, setRvMsg] = useState('');

  const load = () => {
    api.get(`/listings/${id}`).then((r) => setListing(r.data)).catch((e) => setError(errMsg(e)));
    api.get(`/listings/${id}/reviews`).then((r) => setReviews(r.data));
    api.get(`/listings/${id}/availability`).then((r) => setBooked(r.data));
  };
  useEffect(load, [id]);

  // Live price preview.
  const nights = useMemo(() => {
    if (!bk.checkIn || !bk.checkOut) return 0;
    const n = Math.round((new Date(bk.checkOut) - new Date(bk.checkIn)) / 86400000);
    return n > 0 ? n : 0;
  }, [bk]);

  if (error) return <div className="error">{error}</div>;
  if (!listing) return <p>Loading...</p>;

  const total = nights * listing.pricePerNight;

  const reserve = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      await api.post('/bookings', { listingId: id, ...bk });
      setBkMsg({ type: 'success', text: 'Booking confirmed! See it under My trips.' });
      load();
    } catch (err) {
      setBkMsg({ type: 'error', text: errMsg(err) });
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/listings/${id}/reviews`, rv);
      setRv({ rating: 5, comment: '' });
      setRvMsg('');
      load();
    } catch (err) {
      setRvMsg(errMsg(err));
    }
  };

  return (
    <>
      <h1>{listing.title}</h1>
      <p className="muted">
        {listing.city}, {listing.country} · {listing.numReviews ? `★ ${listing.avgRating} (${listing.numReviews} reviews)` : 'No reviews yet'}
      </p>
      <img className="details-img" src={listing.images?.[0] || 'https://placehold.co/1200x500?text=ComeNStay'} alt={listing.title} />

      <div className="details-layout">
        <div>
          <h2>{listing.propertyType} hosted by {listing.host?.name}</h2>
          <p className="muted">{listing.maxGuests} guests · {listing.bedrooms} bedrooms · {listing.beds} beds · {listing.bathrooms} baths</p>
          <p>{listing.description}</p>

          <h3>Amenities</h3>
          <div className="tags">{listing.amenities.map((a) => <span key={a} className="tag">{a}</span>)}</div>

          {booked.length > 0 && (
            <>
              <h3>Already booked</h3>
              <ul className="muted">
                {booked.map((b, i) => (
                  <li key={i}>{new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</li>
                ))}
              </ul>
            </>
          )}

          <h3>Reviews</h3>
          {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
          {reviews.map((r) => (
            <div key={r._id} className="review">
              <strong>{r.user?.name}</strong> <StarRating value={r.rating} />
              <div>{r.comment}</div>
              <small className="muted">{new Date(r.createdAt).toLocaleDateString()}</small>
            </div>
          ))}

          {user && (
            <form onSubmit={submitReview} className="card-box" style={{ marginTop: 16 }}>
              <strong>Leave a review</strong>
              <label>Rating</label>
              <select value={rv.rating} onChange={(e) => setRv({ ...rv, rating: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
              </select>
              <label>Comment</label>
              <textarea required value={rv.comment} onChange={(e) => setRv({ ...rv, comment: e.target.value })} />
              {rvMsg && <div className="error">{rvMsg}</div>}
              <button className="btn" style={{ marginTop: 10 }}>Post review</button>
              <p className="muted" style={{ fontSize: '0.8rem' }}>Only guests who have stayed can review.</p>
            </form>
          )}
        </div>

        <form className="card-box booking-box" onSubmit={reserve}>
          <h2 style={{ marginTop: 0 }}>₹{listing.pricePerNight.toLocaleString('en-IN')} <small className="muted">/ night</small></h2>
          <div className="grid2">
            <div><label>Check-in</label><input type="date" min={today()} required value={bk.checkIn} onChange={(e) => setBk({ ...bk, checkIn: e.target.value })} /></div>
            <div><label>Check-out</label><input type="date" min={bk.checkIn || today()} required value={bk.checkOut} onChange={(e) => setBk({ ...bk, checkOut: e.target.value })} /></div>
          </div>
          <label>Guests</label>
          <input type="number" min="1" max={listing.maxGuests} value={bk.guests} onChange={(e) => setBk({ ...bk, guests: e.target.value })} />

          {nights > 0 && (
            <div style={{ marginTop: 14 }}>
              <div className="price-line"><span>₹{listing.pricePerNight.toLocaleString('en-IN')} × {nights} nights</span><span>₹{total.toLocaleString('en-IN')}</span></div>
              <div className="price-line"><strong>Total</strong><strong>₹{total.toLocaleString('en-IN')}</strong></div>
            </div>
          )}
          {bkMsg.text && <div className={bkMsg.type}>{bkMsg.text}</div>}
          <button className="btn" style={{ width: '100%', marginTop: 12 }}>{user ? 'Reserve' : 'Log in to reserve'}</button>
        </form>
      </div>
    </>
  );
}
