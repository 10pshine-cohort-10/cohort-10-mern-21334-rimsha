const noteService = require('../services/noteService');

const list = async (req, res, next) => {
  try {
    res.json(await noteService.list(req.userId, req.query.q));
  } catch (err) {
    next(err);
  }
};

const get = async (req, res, next) => {
  try {
    res.json(await noteService.get(req.params.id, req.userId));
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    res.status(201).json(await noteService.create(req.userId, req.body));
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    res.json(await noteService.update(req.params.id, req.userId, req.body));
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await noteService.remove(req.params.id, req.userId);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

const importNotes = async (req, res, next) => {
  try {
    res.status(201).json(await noteService.importNotes(req.userId, req.body));
  } catch (err) {
    next(err);
  }
};

module.exports = { list, get, create, update, remove, importNotes };
