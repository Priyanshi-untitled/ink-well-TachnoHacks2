import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 17L10 3L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M5.5 12h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Inkwell
        </Link>

        <nav className={`navbar__nav ${menuOpen ? 'navbar__nav--open' : ''}`}>
          <NavLink to="/" className="navbar__link" onClick={() => setMenuOpen(false)}>
            Read
          </NavLink>
          {user ? (
            <>
              <NavLink to="/write" className="navbar__link" onClick={() => setMenuOpen(false)}>
                Write
              </NavLink>
              <NavLink to="/dashboard" className="navbar__link" onClick={() => setMenuOpen(false)}>
                My posts
              </NavLink>
              <button className="navbar__link navbar__link--btn" onClick={handleLogout}>
                Sign out
              </button>
              <Link to="/dashboard" className="navbar__avatar" onClick={() => setMenuOpen(false)}>
                {user.name?.[0]?.toUpperCase()}
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar__link" onClick={() => setMenuOpen(false)}>Sign in</Link>
              <Link to="/register" className="btn btn--primary btn--sm" onClick={() => setMenuOpen(false)}>Get started</Link>
            </>
          )}
        </nav>

        <button
          className={`navbar__hamburger ${menuOpen ? 'navbar__hamburger--open' : ''}`}
          onClick={() => setMenuOpen((p) => !p)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
