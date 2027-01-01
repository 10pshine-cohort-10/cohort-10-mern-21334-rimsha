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
        <Link to="/" className="brand">Notes App</Link>
        <nav>
          <Link to="/profile">{user.name}</Link>
          <button type="button" className="secondary" onClick={logout}>Log out</button>
        </nav>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
