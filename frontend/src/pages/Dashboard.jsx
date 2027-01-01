import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../api/client.js';
import NoteCard from '../components/NoteCard.jsx';

export default function Dashboard() {
  const [notes, setNotes] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    // Wait for a pause in typing, and ignore responses that arrive out of date.
    const timer = setTimeout(async () => {
      try {
        const data = await request(`/notes?q=${encodeURIComponent(search)}`);
        if (cancelled) return;
        setNotes(data);
        setError('');
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }, search ? 300 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const remove = async (note) => {
    if (!window.confirm(`Delete "${note.title}"?`)) return;
    try {
      await request(`/notes/${note.id}`, { method: 'DELETE' });
      setNotes((current) => current.filter((item) => item.id !== note.id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search notes"
          placeholder="Search notes"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Link to="/notes/new" className="button">New note</Link>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!notes && !error && <p className="status">Loading…</p>}
      {notes?.length === 0 && (
        <p className="status">{search ? 'No notes match your search.' : 'No notes yet.'}</p>
      )}
      <div className="grid">
        {notes?.map((note) => <NoteCard key={note.id} note={note} onDelete={remove} />)}
      </div>
    </>
  );
}
