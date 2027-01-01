import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../api/client.js';
import NoteCard from '../components/NoteCard.jsx';
import { downloadNotes, readNotesFile, sortNotes } from '../utils/notes.js';

export default function Dashboard() {
  const [notes, setNotes] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [sort, setSort] = useState('newest');
  const [version, setVersion] = useState(0);
  const fileInput = useRef(null);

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
  }, [search, version]);

  const remove = async (note) => {
    if (!window.confirm(`Delete "${note.title}"?`)) return;
    try {
      await request(`/notes/${note.id}`, { method: 'DELETE' });
      setNotes((current) => current.filter((item) => item.id !== note.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const exportNotes = async () => {
    setError('');
    setMessage('');
    try {
      // Export everything, not only the notes matching the current search.
      downloadNotes(await request('/notes'));
    } catch (err) {
      setError(err.message);
    }
  };

  const importNotes = async (event) => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    setError('');
    setMessage('');
    try {
      const body = { notes: await readNotesFile(file) };
      const { imported } = await request('/notes/import', { method: 'POST', body });
      setMessage(`Imported ${imported} ${imported === 1 ? 'note' : 'notes'}.`);
      setVersion((current) => current + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      // Lets the same file be chosen again.
      input.value = '';
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>My notes</h1>
        {notes && <span className="badge">{notes.length}</span>}
      </div>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search notes"
          placeholder="Search notes"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Link to="/notes/new" className="button">+ New note</Link>
      </div>
      <div className="actions tools">
        <select aria-label="Sort notes" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="title">Title A–Z</option>
        </select>
        <button type="button" className="secondary" onClick={exportNotes}>Export</button>
        <button type="button" className="secondary" onClick={() => fileInput.current.click()}>
          Import
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          aria-label="Import file"
          hidden
          onChange={importNotes}
        />
      </div>
      {message && <p className="status" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!notes && !error && <p className="status">Loading…</p>}
      {notes?.length === 0 && (
        <div className="empty">
          <p>{search ? 'No notes match your search.' : 'No notes yet.'}</p>
          {!search && <small>Create your first one with the New note button.</small>}
        </div>
      )}
      <div className="grid">
        {notes && sortNotes(notes, sort).map((note) => <NoteCard key={note.id} note={note} onDelete={remove} />)}
      </div>
    </>
  );
}
