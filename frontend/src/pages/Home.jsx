import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client.js';
import ListingCard from '../components/ListingCard.jsx';

const TYPES = ['', 'Apartment', 'House', 'Villa', 'Cabin', 'Beach house', 'Farm stay'];

export default function Home() {
  const [form, setForm] = useState({ search: '', checkIn: '', checkOut: '', guests: '' });
  const [filters, setFilters] = useState({ type: '', sort: 'newest', minPrice: '', maxPrice: '' });
  const [applied, setApplied] = useState({});
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Refetch whenever the applied search/filters or page changes.
  useEffect(() => {
    setLoading(true);
    const params = { ...applied, page, limit: 8 };
    Object.keys(params).forEach((k) => params[k] === '' && delete params[k]);
    api.get('/listings', { params })
      .then((r) => { setData(r.data); setError(''); })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [applied, page]);

  const submit = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied({ ...form, ...filters });
  };
  const set = (setter) => (e) => setter((s) => ({ ...s, [e.target.name]: e.target.value }));

  return (
    <>
      <section className="hero">
        <h1>Find your next stay</h1>
        <p className="muted">Villas, cabins and apartments hosted by real people.</p>
      </section>

      <form className="search" onSubmit={submit}>
        <div><label>Where</label><input name="search" placeholder="City, country or title" value={form.search} onChange={set(setForm)} /></div>
        <div><label>Check-in</label><input type="date" name="checkIn" value={form.checkIn} onChange={set(setForm)} /></div>
        <div><label>Check-out</label><input type="date" name="checkOut" value={form.checkOut} onChange={set(setForm)} /></div>
        <div><label>Guests</label><input type="number" min="1" name="guests" value={form.guests} onChange={set(setForm)} /></div>
        <button className="btn">Search</button>
      </form>

      <div className="filters">
        <select name="type" value={filters.type} onChange={set(setFilters)}>
          {TYPES.map((t) => <option key={t} value={t}>{t || 'All property types'}</option>)}
        </select>
        <select name="sort" value={filters.sort} onChange={set(setFilters)}>
          <option value="newest">Newest</option>
          <option value="priceAsc">Price: low to high</option>
          <option value="priceDesc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
        <input name="minPrice" type="number" placeholder="Min ₹" value={filters.minPrice} onChange={set(setFilters)} />
        <input name="maxPrice" type="number" placeholder="Max ₹" value={filters.maxPrice} onChange={set(setFilters)} />
        <button className="btn ghost" onClick={submit}>Apply filters</button>
      </div>

      {error && <div className="error">{error}</div>}
      {loading ? <p>Loading stays...</p> : data.items.length === 0 ? (
        <p className="muted">No stays match your search.</p>
      ) : (
        <div className="grid">{data.items.map((l) => <ListingCard key={l._id} listing={l} />)}</div>
      )}

      {data.pages > 1 && (
        <div className="pager">
          <button className="btn ghost small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn ghost small" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
