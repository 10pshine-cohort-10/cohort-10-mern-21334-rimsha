const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const clean = (value) => (typeof value === 'string' ? value.trim() : '');

const signToken = (user) =>
  jwt.sign({ sub: String(user.id) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

const toPublicUser = ({ id, name, email }) => ({ id, name, email });

const signup = async (body = {}) => {
  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name || name.length > 100) throw new AppError(400, 'Name is required (100 characters max)');
  if (email.length > 255 || !EMAIL_PATTERN.test(email)) {
    throw new AppError(400, 'A valid email is required');
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new AppError(400, 'Password must be 8 to 72 characters');
  }

  if (await userRepository.findByEmail(email)) {
    throw new AppError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  let user;
  try {
    user = await userRepository.create({ name, email, passwordHash });
  } catch (err) {
    // Two signups with the same email can both pass the check above.
    if (err.code === 'ER_DUP_ENTRY') throw new AppError(409, 'Email is already registered');
    throw err;
  }

  logger.info({ userId: user.id }, 'User signed up');
  return { user: toPublicUser(user), token: signToken(user) };
};

const login = async (body = {}) => {
  const email = clean(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password) throw new AppError(400, 'Email and password are required');

  const user = await userRepository.findByEmail(email);
  const matches = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!matches) throw new AppError(401, 'Invalid email or password');

  logger.info({ userId: user.id }, 'User logged in');
  return { user: toPublicUser(user), token: signToken(user) };
};

const getProfile = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError(404, 'User not found');
  return user;
};

module.exports = { signup, login, getProfile };
