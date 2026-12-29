import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const closeMenu = () => setIsMenuOpen(false);
  const isActive = (route) => location.pathname === route || location.pathname.startsWith(`${route}/`);

  const links = [
    ['/home', 'Home'],
    ['/movies', 'Movies'],
    ['/trailers', 'Trailers'],
    ['/heroes', 'Heroes'],
    ['/heroines', 'Heroines'],
    ['/kollywood-history', 'History'],
  ];

  return (
    <header className="header-container">
      <button className="logo" type="button" onClick={() => { navigate('/home'); closeMenu(); }} aria-label="Namma Kollywood home">
        <span className="logo-main">Namma</span>
        <span className="logo-sub">Kollywood</span>
      </button>

      <button
        className={`mobile-menu-toggle ${isMenuOpen ? 'active' : ''}`}
        type="button"
        onClick={() => setIsMenuOpen(value => !value)}
        aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={isMenuOpen}
        aria-controls="primary-navigation"
      >
        <span></span><span></span><span></span>
      </button>

      <nav id="primary-navigation" className={`nav ${isMenuOpen ? 'mobile-open' : ''}`} aria-label="Primary navigation">
        {links.map(([route, label]) => (
          <button
            key={route}
            type="button"
            className={isActive(route) ? 'active' : ''}
            aria-current={isActive(route) ? 'page' : undefined}
            onClick={() => { navigate(route); closeMenu(); }}
          >
            {label}
          </button>
        ))}
      </nav>

      <button
        className={`mobile-overlay ${isMenuOpen ? 'active' : ''}`}
        type="button"
        onClick={closeMenu}
        aria-label="Close navigation menu"
        tabIndex={isMenuOpen ? 0 : -1}
      />
    </header>
  );
}
