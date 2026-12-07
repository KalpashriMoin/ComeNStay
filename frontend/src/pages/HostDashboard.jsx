import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/client.js';

export default function HostDashboard() {
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    api.get('/listings/mine/all').then((r) => setListings(r.data)).catch((e) => setError(errMsg(e)));
    api.get('/bookings/host').then((r) => setBookings(r.data)).catch((e) => setError(errMsg(e)));
  };
  useEffect(load, []);

  const remove = async (id) => {
    if (!confirm('Delete this listing?')) return;
    try { await api.delete(`/listings/${id}`); load(); } catch (e) { setError(errMsg(e)); }
  };

  const earnings = bookings.filter((b) => b.status === 'confirmed').reduce((s, b) => s + b.totalPrice, 0);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Host dashboard</h1>
        <Link to="/host/new" className="btn">+ New listing</Link>
      </div>
      {error && <div className="error">{error}</div>}

      <div className="grid2" style={{ marginBottom: 24 }}>
        <div className="card-box"><div className="muted">Listings</div><h2 style={{ margin: 0 }}>{listings.length}</h2></div>
        <div className="card-box"><div className="muted">Confirmed earnings</div><h2 style={{ margin: 0 }}>₹{earnings.toLocaleString('en-IN')}</h2></div>
      </div>

      <h2>Your listings</h2>
      {listings.length === 0 ? <p className="muted">You have no listings yet.</p> : (
        <table>
          <thead><tr><th>Title</th><th>City</th><th>Price</th><th>Rating</th><th></th></tr></thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l._id}>
                <td><Link to={`/listings/${l._id}`}>{l.title}</Link></td>
                <td>{l.city}</td>
                <td>₹{l.pricePerNight}</td>
                <td>{l.numReviews ? `${l.avgRating} (${l.numReviews})` : '-'}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <Link to={`/host/edit/${l._id}`} className="btn ghost small">Edit</Link>
                  <button className="btn danger small" onClick={() => remove(l._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2 style={{ marginTop: 30 }}>Reservations</h2>
      {bookings.length === 0 ? <p className="muted">No reservations yet.</p> : (
        <table>
          <thead><tr><th>Listing</th><th>Guest</th><th>Dates</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.listing?.title}</td>
                <td>{b.guest?.name}<br /><small className="muted">{b.guest?.email}</small></td>
                <td>{new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</td>
                <td>₹{b.totalPrice.toLocaleString('en-IN')}</td>
                <td><span className={`badge ${b.status}`}>{b.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
