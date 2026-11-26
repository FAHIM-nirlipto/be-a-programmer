import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { API_URL } from '../config';

export function Layout() {
  const { username, role, canWrite, logout } = useAuth();
  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">Student Portal</span>
        <nav>
          <NavLink to="/students">Students</NavLink>
          <NavLink to="/courses">Courses</NavLink>
        </nav>
        <span className="who">
          {username}
          <span className="badge" title="Decoded from the access token; the server enforces it">
            {!canWrite ? 'read-only' : role === 'ADMIN' ? 'admin' : 'role unknown'}
          </span>
          <button type="button" className="btn btn-small" onClick={() => logout()}>
            Log out
          </button>
        </span>
      </header>
      <main className="content">
        <Outlet />
      </main>
      <footer className="footer">API: {API_URL}</footer>
    </div>
  );
}
