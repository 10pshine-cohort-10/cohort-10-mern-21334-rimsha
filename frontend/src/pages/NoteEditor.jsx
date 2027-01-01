import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { request } from '../api/client.js';

const TOOLBAR = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block', 'link'],
    ['clean'],
  ],
};

export default function NoteEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    request(`/notes/${id}`)
      .then((note) => {
        setTitle(note.title);
        setContent(note.content);
        setLoading(false);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const save = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await request(id ? `/notes/${id}` : '/notes', {
        method: id ? 'PUT' : 'POST',
        body: { title, content },
      });
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  // The form stays hidden until the note has loaded, so it cannot be overwritten with blanks.
  if (loading) {
    return error
      ? <p className="error" role="alert">{error}</p>
      : <p className="status">Loading…</p>;
  }

  return (
    <form className="editor card" onSubmit={save}>
      <h1>{id ? 'Edit note' : 'New note'}</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />
      </label>
      <ReactQuill theme="snow" modules={TOOLBAR} value={content} onChange={setContent} />
      <div className="actions">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <button type="button" className="secondary" onClick={() => navigate('/')}>Cancel</button>
      </div>
    </form>
  );
}
