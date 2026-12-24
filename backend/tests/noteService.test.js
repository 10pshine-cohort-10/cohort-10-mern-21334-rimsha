const { expect } = require('chai');
const sinon = require('sinon');
const noteRepository = require('../src/repositories/noteRepository');
const noteService = require('../src/services/noteService');

describe('noteService', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('lists notes for a user', async () => {
    const notes = [{ id: 1, title: 'Groceries' }];
    sinon.stub(noteRepository, 'findAllByUser').resolves(notes);

    const result = await noteService.listNotes(7, 'groc');

    expect(result).to.deep.equal(notes);
    expect(noteRepository.findAllByUser.calledWith(7, 'groc')).to.equal(true);
  });

  it('creates a note when the title is valid', async () => {
    sinon.stub(noteRepository, 'create').resolves({ id: 3, title: 'Ideas' });

    const note = await noteService.createNote(7, {
      title: '  Ideas  ',
      content: '<p>Hello</p>',
    });

    expect(note.id).to.equal(3);
    expect(noteRepository.create.calledOnce).to.equal(true);
    expect(noteRepository.create.firstCall.args[0].title).to.equal('Ideas');
  });

  it('rejects a note without a title', async () => {
    try {
      await noteService.createNote(7, { title: '   ', content: 'x' });
      throw new Error('Expected create to fail');
    } catch (error) {
      expect(error.statusCode).to.equal(400);
    }
  });

  it('returns 404 when a note does not belong to the user', async () => {
    sinon.stub(noteRepository, 'findByIdForUser').resolves(null);

    try {
      await noteService.getNote(99, 7);
      throw new Error('Expected get to fail');
    } catch (error) {
      expect(error.statusCode).to.equal(404);
    }
  });

  it('deletes a note owned by the user', async () => {
    sinon.stub(noteRepository, 'remove').resolves(true);
    await noteService.deleteNote(4, 7);
    expect(noteRepository.remove.calledWith(4, 7)).to.equal(true);
  });
});
