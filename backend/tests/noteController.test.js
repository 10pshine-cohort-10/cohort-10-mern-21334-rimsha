const { expect } = require('chai');
const sinon = require('sinon');
const noteService = require('../src/services/noteService');
const noteController = require('../src/controllers/noteController');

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

describe('noteController', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('returns the current user notes', async () => {
    sinon.stub(noteService, 'listNotes').resolves([{ id: 1, title: 'One' }]);

    const req = { user: { id: 7 }, query: { q: 'one' } };
    const res = mockRes();
    const next = sinon.stub();

    await noteController.list(req, res, next);

    expect(res.body.data).to.have.length(1);
    expect(noteService.listNotes.calledWith(7, 'one')).to.equal(true);
  });

  it('creates a note and returns 201', async () => {
    sinon.stub(noteService, 'createNote').resolves({ id: 2, title: 'New' });

    const req = { user: { id: 7 }, body: { title: 'New', content: '<p>Hi</p>' } };
    const res = mockRes();
    const next = sinon.stub();

    await noteController.create(req, res, next);

    expect(res.statusCode).to.equal(201);
    expect(res.body.data.title).to.equal('New');
  });
});
