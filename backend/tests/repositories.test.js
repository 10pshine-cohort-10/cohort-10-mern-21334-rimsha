const { expect } = require('chai');
const sinon = require('sinon');
const pool = require('../src/config/db');
const userRepository = require('../src/repositories/userRepository');
const noteRepository = require('../src/repositories/noteRepository');

describe('repositories', () => {
  let execute;
  beforeEach(() => {
    execute = sinon.stub(pool, 'execute');
  });
  afterEach(() => sinon.restore());

  it('returns null when no user matches the email', async () => {
    execute.resolves([[]]);
    expect(await userRepository.findByEmail('a@b.com')).to.equal(null);
  });

  it('returns the user found by id', async () => {
    execute.resolves([[{ id: 1 }]]);
    expect(await userRepository.findById(1)).to.deep.equal({ id: 1 });
  });

  it('creates a user and returns its new id', async () => {
    execute.resolves([{ insertId: 7 }]);
    const user = await userRepository.create({ name: 'A', email: 'a@b.com', passwordHash: 'h' });
    expect(user).to.deep.equal({ id: 7, name: 'A', email: 'a@b.com' });
  });

  it('lists only the notes of the given user', async () => {
    execute.resolves([[]]);
    await noteRepository.findAllByUser(3);
    const [sql, params] = execute.firstCall.args;
    expect(sql).to.include('WHERE user_id = ?');
    expect(params).to.deep.equal([3]);
  });

  it('escapes LIKE wildcards in the search term', async () => {
    execute.resolves([[]]);
    await noteRepository.findAllByUser(3, '50%_');
    expect(execute.firstCall.args[1]).to.deep.equal([3, '%50\\%\\_%', '%50\\%\\_%']);
  });

  it('scopes find, update and delete to the owner', async () => {
    execute.onCall(0).resolves([[]]);
    execute.onCall(1).resolves([{ affectedRows: 1 }]);
    execute.onCall(2).resolves([{ affectedRows: 0 }]);
    expect(await noteRepository.findById(1, 2)).to.equal(null);
    expect(await noteRepository.update(1, 2, { title: 't', content: 'c' })).to.equal(true);
    expect(await noteRepository.remove(1, 2)).to.equal(false);
    execute.getCalls().forEach((call) => expect(call.args[0]).to.include('user_id = ?'));
  });

  it('creates a note and returns its id', async () => {
    execute.resolves([{ insertId: 9 }]);
    expect(await noteRepository.create(1, { title: 't', content: '' })).to.equal(9);
  });
});
