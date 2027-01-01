const sanitizeHtml = require('sanitize-html');
const noteRepository = require('../repositories/noteRepository');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

// Only the markup the rich text editor produces is kept, which blocks stored XSS.
const SANITIZE_OPTIONS = {
  allowedTags: [
    'p', 'br', 'strong', 'em', 'u', 's', 'h1', 'h2', 'h3',
    'ol', 'ul', 'li', 'blockquote', 'pre', 'a', 'span',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    li: ['data-list'],
    '*': ['class'],
  },
  allowedClasses: { '*': [/^ql-/] },
  allowedSchemes: ['http', 'https', 'mailto'],
};

const validate = (body = {}) => {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content : '';
  if (!title || title.length > 200) {
    throw new AppError(400, 'Title is required (200 characters max)');
  }
  // The editor saves ordinary spaces as non-breaking ones, which would stop lines wrapping.
  const html = sanitizeHtml(content, SANITIZE_OPTIONS).replace(/(?<=[^\s>])\u00a0(?=[^\s<])/g, ' ');
  return { title, content: html };
};

const list = (userId, search) =>
  noteRepository.findAllByUser(userId, typeof search === 'string' ? search.trim() : '');

const get = async (id, userId) => {
  const note = await noteRepository.findById(id, userId);
  if (!note) throw new AppError(404, 'Note not found');
  return note;
};

const create = async (userId, body) => {
  const id = await noteRepository.create(userId, validate(body));
  logger.info({ userId, noteId: id }, 'Note created');
  return get(id, userId);
};

const update = async (id, userId, body) => {
  const updated = await noteRepository.update(id, userId, validate(body));
  if (!updated) throw new AppError(404, 'Note not found');
  logger.info({ userId, noteId: Number(id) }, 'Note updated');
  return get(id, userId);
};

const remove = async (id, userId) => {
  const removed = await noteRepository.remove(id, userId);
  if (!removed) throw new AppError(404, 'Note not found');
  logger.info({ userId, noteId: Number(id) }, 'Note deleted');
};

module.exports = { list, get, create, update, remove };
