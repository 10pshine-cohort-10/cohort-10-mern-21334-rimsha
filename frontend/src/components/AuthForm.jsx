import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthForm({ mode }) {
  const isSignup = mode === 'signup';
  const { user, authenticate } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Covers both an existing session and a successful submit.
  if (user) return <Navigate to="/" replace />;

  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authenticate(mode, values);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <section className="auth-intro">
        <span className="logo" aria-hidden="true">N</span>
        <p className="auth-title">Notes App</p>
        <p>Write it down, find it later. Your notes stay private to your account.</p>
        <ul>
          <li>Rich text editing</li>
          <li>Search and sort</li>
          <li>Export and import</li>
        </ul>
      </section>
      <form className="card" onSubmit={submit}>
        <h1>{isSignup ? 'Sign up' : 'Log in'}</h1>
        {error && <p className="error" role="alert">{error}</p>}
        {isSignup && (
          <label>
            Name
            <input name="name" value={values.name} onChange={change} maxLength={100} required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={values.email} onChange={change} required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            value={values.password}
            onChange={change}
            minLength={isSignup ? 8 : undefined}
            required
          />
        </label>
        <button type="submit" disabled={busy}>{isSignup ? 'Create account' : 'Log in'}</button>
        <p>
          {isSignup ? 'Already have an account? ' : 'New here? '}
          <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Log in' : 'Sign up'}</Link>
        </p>
      </form>
    </main>
  );
}

AuthForm.propTypes = { mode: PropTypes.oneOf(['login', 'signup']).isRequired };
