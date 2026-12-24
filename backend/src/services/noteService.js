const noteRepository = require('../repositories/noteRepository');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

function validateNote({ title, content }) {
  const cleanTitle = String(title || '').trim();
  const cleanContent = String(content || '');

  if (!cleanTitle) {
    throw new AppError('Note title is required', 400);
  }

  if (cleanTitle.length > 255) {
    throw new AppError('Note title must be 255 characters or fewer', 400);
  }

  return { title: cleanTitle, content: cleanContent };
}

async function listNotes(userId, search = '') {
  return noteRepository.findAllByUser(userId, String(search || '').trim());
}

async function getNote(noteId, userId) {
  const note = await noteRepository.findByIdForUser(noteId, userId);
  if (!note) {
    throw new AppError('Note not found', 404);
  }
  return note;
}

async function createNote(userId, payload) {
  const noteData = validateNote(payload);
  const note = await noteRepository.create({ userId, ...noteData });
  logger.info({ userId, noteId: note.id }, 'Note created');
  return note;
}

async function updateNote(noteId, userId, payload) {
  await getNote(noteId, userId);
  const noteData = validateNote(payload);
  const note = await noteRepository.update({ noteId, userId, ...noteData });
  logger.info({ userId, noteId }, 'Note updated');
  return note;
}

async function deleteNote(noteId, userId) {
  const deleted = await noteRepository.remove(noteId, userId);
  if (!deleted) {
    throw new AppError('Note not found', 404);
  }
  logger.info({ userId, noteId }, 'Note deleted');
}

module.exports = {
  listNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
};
