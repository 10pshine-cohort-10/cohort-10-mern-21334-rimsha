const { expect } = require('chai');
const sinon = require('sinon');
const db = require('../src/config/db');
const userRepository = require('../src/repositories/userRepository');

describe('userRepository', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('finds a user by email', async () => {
    sinon.stub(db, 'query').resolves([{ id: 1, email: 'ada@example.com' }]);

    const user = await userRepository.findByEmail('ada@example.com');

    expect(user.id).to.equal(1);
    expect(db.query.firstCall.args[1]).to.deep.equal(['ada@example.com']);
  });

  it('returns null when no user matches the email', async () => {
    sinon.stub(db, 'query').resolves([]);
    const user = await userRepository.findByEmail('missing@example.com');
    expect(user).to.equal(null);
  });

  it('creates a user and reloads the public record', async () => {
    const query = sinon.stub(db, 'query');
    query.onFirstCall().resolves({ insertId: 9 });
    query.onSecondCall().resolves([{ id: 9, name: 'Ada', email: 'ada@example.com' }]);

    const user = await userRepository.create({
      name: 'Ada',
      email: 'ada@example.com',
      passwordHash: 'hashed',
    });

    expect(user.id).to.equal(9);
    expect(query.callCount).to.equal(2);
  });
});
