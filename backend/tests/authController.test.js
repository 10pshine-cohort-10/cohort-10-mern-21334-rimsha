const { expect } = require('chai');
const sinon = require('sinon');
const authService = require('../src/services/authService');
const authController = require('../src/controllers/authController');

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('authController', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('returns 201 after signup', async () => {
    sinon.stub(authService, 'signup').resolves({
      user: { id: 1, email: 'ada@example.com' },
      token: 'abc',
    });

    const req = { body: { name: 'Ada', email: 'ada@example.com', password: 'secret1' } };
    const res = mockRes();
    const next = sinon.stub();

    await authController.signup(req, res, next);

    expect(res.statusCode).to.equal(201);
    expect(res.body.success).to.equal(true);
    expect(res.body.data.token).to.equal('abc');
    expect(next.called).to.equal(false);
  });

  it('passes login errors to next()', async () => {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    sinon.stub(authService, 'login').rejects(error);

    const req = { body: { email: 'ada@example.com', password: 'nope' } };
    const res = mockRes();
    const next = sinon.stub();

    await authController.login(req, res, next);

    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args[0].statusCode).to.equal(401);
  });
});
