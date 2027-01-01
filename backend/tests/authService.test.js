const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const userRepository = require('../src/repositories/userRepository');
const authService = require('../src/services/authService');

const valid = { name: 'Sam', email: 'Sam@Example.com', password: 'password123' };

const rejectsWith = async (promise, statusCode) => {
  const error = await promise.then(() => null, (err) => err);
  expect(error).to.have.property('statusCode', statusCode);
};

describe('authService', () => {
  afterEach(() => sinon.restore());

  it('signs up a user with a hashed password and returns a token', async () => {
    sinon.stub(userRepository, 'findByEmail').resolves(null);
    const create = sinon.stub(userRepository, 'create')
      .callsFake(async ({ name, email }) => ({ id: 1, name, email }));

    const result = await authService.signup(valid);

    expect(result.user).to.deep.equal({ id: 1, name: 'Sam', email: 'sam@example.com' });
    expect(result.token).to.be.a('string');
    expect(create.firstCall.args[0].passwordHash).to.not.equal(valid.password);
  });

  it('rejects invalid input', async () => {
    await rejectsWith(authService.signup({ ...valid, name: ' ' }), 400);
    await rejectsWith(authService.signup({ ...valid, email: 'nope' }), 400);
    await rejectsWith(authService.signup({ ...valid, password: 'short' }), 400);
    await rejectsWith(authService.login({}), 400);
  });

  it('rejects an email that is already registered', async () => {
    sinon.stub(userRepository, 'findByEmail').resolves({ id: 1 });
    await rejectsWith(authService.signup(valid), 409);
  });

  it('reports a duplicate caught by the database as 409', async () => {
    sinon.stub(userRepository, 'findByEmail').resolves(null);
    sinon.stub(userRepository, 'create').rejects(Object.assign(new Error(), { code: 'ER_DUP_ENTRY' }));
    await rejectsWith(authService.signup(valid), 409);
  });

  it('logs in with the right password only', async () => {
    const passwordHash = await bcrypt.hash('password123', 4);
    sinon.stub(userRepository, 'findByEmail')
      .resolves({ id: 1, name: 'Sam', email: 'sam@example.com', password_hash: passwordHash });

    const result = await authService.login(valid);
    expect(result.user).to.not.have.property('password_hash');
    await rejectsWith(authService.login({ ...valid, password: 'wrong-password' }), 401);
  });

  it('throws 404 for a missing profile', async () => {
    sinon.stub(userRepository, 'findById').resolves(null);
    await rejectsWith(authService.getProfile(1), 404);
  });
});
