import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/client.js';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () =>
    api.get('/bookings/mine')
      .then((r) => setBookings(r.data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try { await api.patch(`/bookings/${id}/cancel`); load(); } catch (e) { setError(errMsg(e)); }
  };

  if (loading) return <p>Loading...</p>;
  return (
    <>
      <h1>My trips</h1>
      {error && <div className="error">{error}</div>}
      {bookings.length === 0 && <p className="muted">No trips yet. <Link to="/" style={{ color: 'var(--brand)' }}>Find a stay</Link></p>}
      {bookings.length > 0 && (
        <table>
          <thead><tr><th>Stay</th><th>Dates</th><th>Guests</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.listing ? <Link to={`/listings/${b.listing._id}`}>{b.listing.title}</Link> : 'Removed listing'}<br /><small className="muted">{b.listing?.city}</small></td>
                <td>{new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</td>
                <td>{b.guests}</td>
                <td>₹{b.totalPrice.toLocaleString('en-IN')}</td>
                <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                <td>{b.status === 'confirmed' && new Date(b.checkIn) > new Date() && <button className="btn ghost small" onClick={() => cancel(b._id)}>Cancel</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
