import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/client.js';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'guest' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(form);
      navigate(user.role === 'host' ? '/host' : '/');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="card-box form-wrap" onSubmit={submit}>
      <h2>Create your account</h2>
      {error && <div className="error">{error}</div>}
      <label>Full name</label>
      <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <label>Email</label>
      <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <label>Password (min 6 characters)</label>
      <input type="password" minLength={6} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <label>I want to</label>
      <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
        <option value="guest">Book stays (guest)</option>
        <option value="host">List my place (host)</option>
      </select>
      <button className="btn" style={{ width: '100%', marginTop: 16 }}>Sign up</button>
      <p className="muted">Already registered? <Link to="/login" style={{ color: 'var(--brand)' }}>Log in</Link></p>
    </form>
  );
}
