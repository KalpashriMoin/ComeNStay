import { useEffect, useState } from 'react';
import api from '../api/client.js';
import ListingCard from '../components/ListingCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Wishlist() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Refetch when the wishlist ids change (heart toggled).
  useEffect(() => {
    api.get('/auth/wishlist').then((r) => setItems(r.data)).finally(() => setLoading(false));
  }, [user?.wishlist?.length]);

  if (loading) return <p>Loading...</p>;
  return (
    <>
      <h1>Your wishlist</h1>
      {items.length === 0 ? <p className="muted">Tap the heart on a stay to save it here.</p> : (
        <div className="grid">{items.map((l) => <ListingCard key={l._id} listing={l} />)}</div>
      )}
    </>
  );
}
