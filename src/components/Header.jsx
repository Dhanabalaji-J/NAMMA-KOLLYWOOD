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
    ['/heroes', 'Heroes'],
    ['/heroines', 'Heroines'],
    ['/kollywood-history', 'Kollywood History'],
  ];

  return (
    <div className="header-container">
      <div
  className="logo"
  onClick={() => {
    navigate('/home');
    closeMenu();
  }}
  title="Go to Home"
>
  <span className="logo-main">Namma</span>
  <span className="logo-sub">Kollywood</span>
</div>

      <div
        className={`mobile-menu-toggle ${isMenuOpen ? 'active' : ''}`}
        onClick={() => setIsMenuOpen(v => !v)}
        aria-label="Toggle navigation"
      >
        <span></span><span></span><span></span>
      </div>

      <nav className={`nav ${isMenuOpen ? 'mobile-open' : ''}`}>
        {links.map(([route, label]) => (
          <h3
            key={route}
            className={isActive(route) || (route === '/home' && location.pathname === '/') ? 'active' : ''}
            onClick={() => { navigate(route); closeMenu(); }}
          >
            {label}
          </h3>
        ))}
      </nav>

      <div className={`mobile-overlay ${isMenuOpen ? 'active' : ''}`} onClick={closeMenu}></div>
    </div>
  );
}
