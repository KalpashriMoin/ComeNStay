import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, restore the session from the saved token.
  useEffect(() => {
    const token = localStorage.getItem('cns_token');
    if (!token) return setLoading(false);
    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => localStorage.removeItem('cns_token'))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = ({ token, user }) => {
    localStorage.setItem('cns_token', token);
    setUser(user);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data);
    return data.user;
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    saveSession(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('cns_token');
    setUser(null);
  };

  const toggleWishlist = async (listingId) => {
    const { data } = await api.post(`/auth/wishlist/${listingId}`);
    setUser((u) => ({ ...u, wishlist: data.wishlist }));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, toggleWishlist }}>
      {children}
    </AuthContext.Provider>
  );
}
