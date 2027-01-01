const { expect } = require('chai');
const sinon = require('sinon');
const noteRepository = require('../src/repositories/noteRepository');
const noteService = require('../src/services/noteService');

const rejectsWith = async (promise, statusCode) => {
  const error = await promise.then(() => null, (err) => err);
  expect(error).to.have.property('statusCode', statusCode);
};

describe('noteService', () => {
  afterEach(() => sinon.restore());

  it('removes scripts from note content before saving', async () => {
    const create = sinon.stub(noteRepository, 'create').resolves(1);
    sinon.stub(noteRepository, 'findById').resolves({ id: 1 });

    await noteService.create(2, {
      title: ' Hi ',
      content: '<p onclick="x()">ok</p><script>alert(1)</script><a href="javascript:x()">l</a>',
    });

    expect(create.firstCall.args[1]).to.deep.equal({ title: 'Hi', content: '<p>ok</p><a>l</a>' });
  });

  it('turns the non-breaking spaces from the editor back into spaces', async () => {
    const create = sinon.stub(noteRepository, 'create').resolves(1);
    sinon.stub(noteRepository, 'findById').resolves({ id: 1 });

    await noteService.create(2, { title: 't', content: '<p>buy&nbsp;fresh&nbsp;milk</p>' });

    expect(create.firstCall.args[1].content).to.equal('<p>buy fresh milk</p>');
  });

  it('imports valid notes and rejects the whole file if one is invalid', async () => {
    const create = sinon.stub(noteRepository, 'create').resolves(1);

    const result = await noteService.importNotes(2, { notes: [{ title: 'a' }, { title: 'b' }] });
    expect(result).to.deep.equal({ imported: 2 });

    create.resetHistory();
    await rejectsWith(noteService.importNotes(2, { notes: [{ title: 'a' }, null] }), 400);
    await rejectsWith(noteService.importNotes(2, { notes: [] }), 400);
    await rejectsWith(noteService.importNotes(2, {}), 400);
    expect(create.called).to.equal(false);
  });

  it('requires a title', async () => {
    await rejectsWith(noteService.create(1, { title: '  ' }), 400);
  });

  it('throws 404 for notes the user does not own', async () => {
    sinon.stub(noteRepository, 'findById').resolves(null);
    sinon.stub(noteRepository, 'update').resolves(false);
    sinon.stub(noteRepository, 'remove').resolves(false);

    await rejectsWith(noteService.get(1, 2), 404);
    await rejectsWith(noteService.update(1, 2, { title: 't' }), 404);
    await rejectsWith(noteService.remove(1, 2), 404);
  });
});
