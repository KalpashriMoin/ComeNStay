import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/client.js';

const TYPES = ['Apartment', 'House', 'Villa', 'Cabin', 'Beach house', 'Farm stay'];
const empty = {
  title: '', description: '', propertyType: 'Apartment', pricePerNight: '', city: '', country: 'India',
  address: '', maxGuests: 2, bedrooms: 1, beds: 1, bathrooms: 1, amenities: '', images: '',
};

// Used for both "create" (/host/new) and "edit" (/host/edit/:id).
export default function ListingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/listings/${id}`).then(({ data }) =>
      setForm({ ...data, amenities: data.amenities.join(', '), images: data.images.join('\n') })
    );
  }, [id]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      pricePerNight: Number(form.pricePerNight),
      maxGuests: Number(form.maxGuests),
      bedrooms: Number(form.bedrooms),
      beds: Number(form.beds),
      bathrooms: Number(form.bathrooms),
      amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      images: form.images.split('\n').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (id) await api.put(`/listings/${id}`, payload);
      else await api.post('/listings', payload);
      navigate('/host');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="card-box form-wrap wide" onSubmit={submit}>
      <h2>{id ? 'Edit listing' : 'Create a listing'}</h2>
      {error && <div className="error">{error}</div>}
      <label>Title</label>
      <input name="title" required value={form.title} onChange={set} />
      <label>Description</label>
      <textarea name="description" required value={form.description} onChange={set} />
      <div className="grid2">
        <div><label>Property type</label>
          <select name="propertyType" value={form.propertyType} onChange={set}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label>Price per night (₹)</label><input type="number" min="1" name="pricePerNight" required value={form.pricePerNight} onChange={set} /></div>
        <div><label>City</label><input name="city" required value={form.city} onChange={set} /></div>
        <div><label>Country</label><input name="country" required value={form.country} onChange={set} /></div>
      </div>
      <label>Address</label>
      <input name="address" value={form.address} onChange={set} />
      <div className="grid2">
        <div><label>Max guests</label><input type="number" min="1" name="maxGuests" value={form.maxGuests} onChange={set} /></div>
        <div><label>Bedrooms</label><input type="number" min="0" name="bedrooms" value={form.bedrooms} onChange={set} /></div>
        <div><label>Beds</label><input type="number" min="1" name="beds" value={form.beds} onChange={set} /></div>
        <div><label>Bathrooms</label><input type="number" min="0" name="bathrooms" value={form.bathrooms} onChange={set} /></div>
      </div>
      <label>Amenities (comma separated)</label>
      <input name="amenities" placeholder="Wifi, Pool, Kitchen" value={form.amenities} onChange={set} />
      <label>Image URLs (one per line)</label>
      <textarea name="images" value={form.images} onChange={set} />
      <button className="btn" style={{ marginTop: 16 }}>{id ? 'Save changes' : 'Publish listing'}</button>
    </form>
  );
}
