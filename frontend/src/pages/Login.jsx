import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/client.js';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="card-box form-wrap" onSubmit={submit}>
      <h2>Log in</h2>
      {error && <div className="error">{error}</div>}
      <label>Email</label>
      <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <label>Password</label>
      <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button className="btn" style={{ width: '100%', marginTop: 16 }}>Log in</button>
      <p className="muted">No account? <Link to="/register" style={{ color: 'var(--brand)' }}>Sign up</Link></p>
      <p className="muted" style={{ fontSize: '0.8rem' }}>Demo: guest@comenstay.com or host@comenstay.com / password123</p>
    </form>
  );
}
