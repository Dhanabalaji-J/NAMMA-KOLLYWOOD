import { Link } from 'react-router-dom';

const navigation = [
  { to: '/home', label: 'Home' },
  { to: '/movies', label: 'Movies' },
  { to: '/trailers', label: 'Trailers' },
  { to: '/heroes', label: 'Heroes' },
  { to: '/heroines', label: 'Heroines' },
  { to: '/kollywood-history', label: 'History' },
];

export default function HomeDownside() {
  return (
    <footer className="nk-footer">
      <div className="nk-footer-inner">
        <div className="nk-footer-top">
          <Link to="/home" className="nk-footer-brand" aria-label="Namma Kollywood home">
            <span className="nk-footer-mark">NK</span>
            <span className="nk-footer-brand-copy">
              <strong>NAMMA KOLLYWOOD</strong>
              <small>Your world of Tamil cinema.</small>
            </span>
          </Link>
          <nav className="nk-footer-nav" aria-label="Footer navigation">
            {navigation.map(item => (
              <Link key={item.to} to={item.to}>{item.label}</Link>
            ))}
          </nav>
        </div>
        <div className="nk-footer-bottom">
          <span>Discover films. Celebrate stars. Explore Kollywood.</span>
          <span>© {new Date().getFullYear()} Namma Kollywood</span>
        </div>
      </div>
    </footer>
  );
}
