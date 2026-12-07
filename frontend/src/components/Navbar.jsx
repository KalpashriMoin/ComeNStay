import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="logo">ComeNStay</Link>
        <nav className="nav-links">
          {user?.role === 'host' && <Link to="/host">Host dashboard</Link>}
          {user && <Link to="/trips">My trips</Link>}
          {user && <Link to="/wishlist">Wishlist</Link>}
          {user ? (
            <>
              <span className="muted">Hi, {user.name.split(' ')[0]}</span>
              <button className="btn ghost small" onClick={() => { logout(); navigate('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn small">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
