const { expect } = require('chai');
const request = require('supertest');
const { createApp } = require('../src/app');

describe('app', () => {
  const app = createApp();

  it('responds to health checks', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).to.equal(200);
    expect(res.body.success).to.equal(true);
  });

  it('rejects note access without a token', async () => {
    const res = await request(app).get('/api/notes');
    expect(res.status).to.equal(401);
    expect(res.body.success).to.equal(false);
  });

  it('returns JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).to.equal(404);
    expect(res.body.message).to.match(/not found/i);
  });
});
