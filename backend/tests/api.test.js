const { expect } = require('chai');
const sinon = require('sinon');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const authService = require('../src/services/authService');
const noteService = require('../src/services/noteService');

const auth = `Bearer ${jwt.sign({ sub: '5' }, process.env.JWT_SECRET)}`;

describe('API', () => {
  afterEach(() => sinon.restore());

  it('reports health and returns 404 for unknown routes', async () => {
    expect((await request(app).get('/api/health')).status).to.equal(200);
    expect((await request(app).get('/api/nothing')).status).to.equal(404);
  });

  it('protects notes from anonymous and forged requests', async () => {
    expect((await request(app).get('/api/notes')).status).to.equal(401);
    const forged = `Bearer ${jwt.sign({ sub: '5' }, 'other-secret')}`;
    expect((await request(app).get('/api/notes').set('Authorization', forged)).status).to.equal(401);
  });

  it('handles signup, login, profile and logout', async () => {
    sinon.stub(authService, 'signup').resolves({ token: 't' });
    sinon.stub(authService, 'login').resolves({ token: 't' });
    sinon.stub(authService, 'getProfile').resolves({ id: 5 });

    expect((await request(app).post('/api/auth/signup').send({})).status).to.equal(201);
    expect((await request(app).post('/api/auth/login').send({})).status).to.equal(200);
    expect((await request(app).get('/api/auth/me').set('Authorization', auth)).body.id).to.equal(5);
    expect((await request(app).post('/api/auth/logout').set('Authorization', auth)).status)
      .to.equal(204);
  });

  it('serves the notes CRUD endpoints for the signed-in user', async () => {
    const list = sinon.stub(noteService, 'list').resolves([]);
    sinon.stub(noteService, 'get').resolves({ id: 1 });
    sinon.stub(noteService, 'create').resolves({ id: 1 });
    sinon.stub(noteService, 'update').resolves({ id: 1 });
    sinon.stub(noteService, 'remove').resolves();
    const send = (method, url) => request(app)[method](url).set('Authorization', auth);

    expect((await send('get', '/api/notes?q=hi')).status).to.equal(200);
    expect(list.firstCall.args).to.deep.equal([5, 'hi']);
    expect((await send('get', '/api/notes/1')).status).to.equal(200);
    expect((await send('post', '/api/notes')).status).to.equal(201);
    expect((await send('put', '/api/notes/1')).status).to.equal(200);
    expect((await send('delete', '/api/notes/1')).status).to.equal(204);
  });

  it('imports notes for the signed-in user', async () => {
    const importNotes = sinon.stub(noteService, 'importNotes').resolves({ imported: 1 });
    const res = await request(app).post('/api/notes/import').set('Authorization', auth)
      .send({ notes: [{ title: 'a' }] });

    expect(res.status).to.equal(201);
    expect(importNotes.firstCall.args[0]).to.equal(5);

    importNotes.rejects(new Error('boom'));
    expect((await request(app).post('/api/notes/import').set('Authorization', auth)).status)
      .to.equal(500);
  });

  it('passes service failures to the global error handler without leaking details', async () => {
    ['list', 'get', 'create', 'update', 'remove']
      .forEach((name) => sinon.stub(noteService, name).rejects(new Error('db password wrong')));
    ['signup', 'login', 'getProfile']
      .forEach((name) => sinon.stub(authService, name).rejects(new Error('boom')));

    const calls = [
      ['get', '/api/notes'], ['get', '/api/notes/1'], ['post', '/api/notes'],
      ['put', '/api/notes/1'], ['delete', '/api/notes/1'], ['post', '/api/auth/signup'],
      ['post', '/api/auth/login'], ['get', '/api/auth/me'],
    ];
    for (const [method, url] of calls) {
      const res = await request(app)[method](url).set('Authorization', auth);
      expect(res.status).to.equal(500);
      expect(res.body.message).to.not.include('password');
    }
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app).post('/api/auth/login')
      .set('Content-Type', 'application/json').send('{bad');
    expect(res.status).to.equal(400);
  });
});
