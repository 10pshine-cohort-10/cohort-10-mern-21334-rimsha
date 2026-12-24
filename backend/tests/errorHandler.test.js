const { expect } = require('chai');
const sinon = require('sinon');
const { errorHandler, notFound } = require('../src/middleware/errorHandler');
const AppError = require('../src/utils/AppError');

describe('error handling middleware', () => {
  it('creates a 404 error for unknown routes', (done) => {
    const req = { method: 'GET', originalUrl: '/missing' };
    notFound(req, {}, (error) => {
      expect(error).to.be.instanceOf(AppError);
      expect(error.statusCode).to.equal(404);
      done();
    });
  });

  it('returns a JSON error payload', () => {
    const req = { method: 'POST', originalUrl: '/api/notes', user: { id: 1 } };
    const res = {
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

    errorHandler(new AppError('Note title is required', 400), req, res, sinon.stub());

    expect(res.statusCode).to.equal(400);
    expect(res.body.success).to.equal(false);
    expect(res.body.message).to.equal('Note title is required');
  });
});
