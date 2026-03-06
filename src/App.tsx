import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Button } from './components/Button';

function Nav() {
  const loc = useLocation();
  return (
    <div className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          <span className="brand-badge" aria-hidden="true" />
          <span>Briefly</span>
        </Link>

        <div className="nav-links">
          <NavLink
            to="/"
            style={({ isActive }) => ({
              opacity: isActive ? 1 : 0.9,
              color: isActive ? 'var(--text)' : 'var(--muted)'
            })}
          >
            Home
          </NavLink>
          <NavLink
            to="/app"
            style={({ isActive }) => ({
              opacity: isActive ? 1 : 0.9,
              color: isActive ? 'var(--text)' : 'var(--muted)'
            })}
          >
            Demo
          </NavLink>
          {loc.pathname !== '/app' ? (
            <Link to="/app">
              <Button variant="primary">Try it</Button>
            </Link>
          ) : (
            <Link to="/">
              <Button variant="secondary">Back</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  return (
    <>
      <Nav />
      <Outlet />
      <footer style={{ padding: '26px 0 40px' }}>
        <div className="container" style={{ color: 'var(--muted)', fontWeight: 650, fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <span>© {new Date().getFullYear()} Briefly (demo)</span>
            <span>Built with Vite + React • AI + local fallback</span>
          </div>
        </div>
      </footer>
      <SpeedInsights />
    </>
  );
}
