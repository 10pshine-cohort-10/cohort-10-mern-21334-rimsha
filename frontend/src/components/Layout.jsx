import { Link, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Wraps every signed-in screen and redirects visitors to the login page.
export default function Layout() {
  const { user, loading, logout } = useAuth();

  if (loading) return <p className="status">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="logo" aria-hidden="true">N</span>
          Notes App
        </Link>
        <nav>
          <Link to="/profile" className="user" aria-label="Your profile">
            <span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
            <span className="user-name">{user.name}</span>
          </Link>
          <button type="button" className="secondary" onClick={logout}>Log out</button>
        </nav>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
