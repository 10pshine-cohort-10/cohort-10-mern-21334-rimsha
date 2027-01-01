import { useEffect, useState } from 'react';
import { request } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(user);

  // The login response has no join date, so load the full profile.
  useEffect(() => {
    request('/auth/me').then(setProfile).catch(() => {});
  }, []);

  return (
    <section className="card profile">
      <span className="avatar large" aria-hidden="true">{profile.name.charAt(0).toUpperCase()}</span>
      <h1>Profile</h1>
      <p><strong>Name:</strong> {profile.name}</p>
      <p><strong>Email:</strong> {profile.email}</p>
      {profile.created_at && (
        <p><strong>Member since:</strong> {new Date(profile.created_at).toLocaleDateString()}</p>
      )}
      <button type="button" onClick={logout}>Log out</button>
    </section>
  );
}
