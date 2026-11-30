'use strict';

const { expect } = require('chai');
const FakeCache = require('./doubles/fake-cache');

describe('Fake: FakeCache поводиться як справжній кеш', function () {
  let cache;

  beforeEach(function () {
    cache = new FakeCache();
  });

  it('спочатку порожній', function () {
    expect(cache.size).to.equal(0);
    expect(cache.has('a')).to.be.false;
  });

  it('set/get зберігають і повертають значення', function () {
    cache.set('a', 42);
    expect(cache.has('a')).to.be.true;
    expect(cache.get('a')).to.equal(42);
    expect(cache.size).to.equal(1);
  });

  it('повторний set перезаписує значення', function () {
    cache.set('a', 1).set('a', 2);
    expect(cache.get('a')).to.equal(2);
    expect(cache.size).to.equal(1);
  });
});
