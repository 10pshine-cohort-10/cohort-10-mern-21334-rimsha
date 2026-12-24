const noteService = require('../services/noteService');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const notes = await noteService.listNotes(req.user.id, req.query.q);
  res.json({ success: true, data: notes });
});

const getOne = asyncHandler(async (req, res) => {
  const note = await noteService.getNote(req.params.id, req.user.id);
  res.json({ success: true, data: note });
});

const create = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user.id, req.body);
  res.status(201).json({ success: true, data: note });
});

const update = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(req.params.id, req.user.id, req.body);
  res.json({ success: true, data: note });
});

const remove = asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.params.id, req.user.id);
  res.json({ success: true, message: 'Note deleted' });
});

module.exports = { list, getOne, create, update, remove };
