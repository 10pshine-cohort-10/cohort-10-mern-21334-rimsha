const { expect } = require('chai');
const sinon = require('sinon');
const db = require('../src/config/db');
const noteRepository = require('../src/repositories/noteRepository');

describe('noteRepository', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('loads notes for one user with an optional search', async () => {
    sinon.stub(db, 'query').resolves([{ id: 1, title: 'Todo' }]);

    const notes = await noteRepository.findAllByUser(5, 'todo');

    expect(notes).to.have.length(1);
    expect(db.query.firstCall.args[1][0]).to.equal(5);
  });

  it('deletes a note only for the owning user', async () => {
    sinon.stub(db, 'query').resolves({ affectedRows: 1 });

    const deleted = await noteRepository.remove(3, 5);

    expect(deleted).to.equal(true);
    expect(db.query.firstCall.args[1]).to.deep.equal([3, 5]);
  });
});
