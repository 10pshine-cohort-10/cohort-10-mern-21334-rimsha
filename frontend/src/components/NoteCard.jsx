import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { toExcerpt } from '../utils/text.js';

export default function NoteCard({ note, onDelete }) {
  return (
    <article className="card note">
      <h2>{note.title}</h2>
      <p>{toExcerpt(note.content)}</p>
      <small>Updated {new Date(note.updated_at).toLocaleString()}</small>
      <div className="row">
        <Link to={`/notes/${note.id}`}>Edit</Link>
        <button type="button" className="danger" onClick={() => onDelete(note)}>Delete</button>
      </div>
    </article>
  );
}

NoteCard.propTypes = {
  note: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    updated_at: PropTypes.string.isRequired,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
};
