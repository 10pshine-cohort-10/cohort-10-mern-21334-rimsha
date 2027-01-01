const authService = require('../services/authService');
const logger = require('../utils/logger');

const signup = async (req, res, next) => {
  try {
    res.status(201).json(await authService.signup(req.body));
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    res.json(await authService.login(req.body));
  } catch (err) {
    next(err);
  }
};

// Tokens are stateless: the client discards its token, the server records the event.
const logout = (req, res) => {
  logger.info({ userId: req.userId }, 'User logged out');
  res.status(204).end();
};

const me = async (req, res, next) => {
  try {
    res.json(await authService.getProfile(req.userId));
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, logout, me };
