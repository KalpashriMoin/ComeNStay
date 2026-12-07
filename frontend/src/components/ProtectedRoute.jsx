import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Wrap a page: redirects to /login when logged out; `host` also requires the host role.
export default function ProtectedRoute({ children, host = false }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (host && user.role !== 'host') return <Navigate to="/" replace />;
  return children;
}
