const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../src/repositories/userRepository');
const authService = require('../src/services/authService');
const AppError = require('../src/utils/AppError');

describe('authService', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('creates a user and returns a token on signup', async () => {
    sinon.stub(userRepository, 'findByEmail').resolves(null);
    sinon.stub(bcrypt, 'hash').resolves('hashed-password');
    sinon.stub(userRepository, 'create').resolves({
      id: 1,
      name: 'Ada',
      email: 'ada@example.com',
      created_at: '2026-01-01',
    });
    sinon.stub(jwt, 'sign').returns('token-123');

    const result = await authService.signup({
      name: 'Ada',
      email: 'Ada@Example.com',
      password: 'secret1',
    });

    expect(result.token).to.equal('token-123');
    expect(result.user.email).to.equal('ada@example.com');
    expect(userRepository.create.calledOnce).to.equal(true);
  });

  it('rejects signup when the email is already used', async () => {
    sinon.stub(userRepository, 'findByEmail').resolves({ id: 1 });

    try {
      await authService.signup({
        name: 'Ada',
        email: 'ada@example.com',
        password: 'secret1',
      });
      throw new Error('Expected signup to fail');
    } catch (error) {
      expect(error).to.be.instanceOf(AppError);
      expect(error.statusCode).to.equal(409);
    }
  });

  it('logs a user in with a valid password', async () => {
    sinon.stub(userRepository, 'findByEmail').resolves({
      id: 2,
      name: 'Lin',
      email: 'lin@example.com',
      password_hash: 'hashed',
      created_at: '2026-01-01',
    });
    sinon.stub(bcrypt, 'compare').resolves(true);
    sinon.stub(jwt, 'sign').returns('token-abc');

    const result = await authService.login({
      email: 'lin@example.com',
      password: 'secret1',
    });

    expect(result.user.name).to.equal('Lin');
    expect(result.token).to.equal('token-abc');
  });

  it('rejects login with a bad password', async () => {
    sinon.stub(userRepository, 'findByEmail').resolves({
      id: 2,
      email: 'lin@example.com',
      password_hash: 'hashed',
    });
    sinon.stub(bcrypt, 'compare').resolves(false);

    try {
      await authService.login({ email: 'lin@example.com', password: 'wrong' });
      throw new Error('Expected login to fail');
    } catch (error) {
      expect(error.statusCode).to.equal(401);
    }
  });
});
