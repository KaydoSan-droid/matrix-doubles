'use strict';

const { expect } = require('chai');
const sinon = require('sinon');
const Matrix = require('../src/matrix');
const LinearSolver = require('../src/linear-solver');
const FakeCache = require('./doubles/fake-cache');
const { expectCloseMatrix } = require('./helpers/assertions');

// FAKE: sinon.fake() для логера, FakeCache для кешу; SPY: спостереження за реальним методом
describe('Fake та Spy: логер, кеш і шпигуни', function () {
  let A;
  let b;
  let logger;
  let cache;
  let solver;

  beforeEach(function () {
    A = new Matrix([[2, 1], [1, 3]]);
    b = new Matrix([[3], [5]]);
    logger = { info: sinon.fake(), warn: sinon.fake() };
    cache = new FakeCache();
    solver = new LinearSolver({ logger, cache });
  });

  it('після успішного розв’язання логер отримує info("System solved")', function () {
    solver.solve(A, b);

    expect(logger.info).to.have.been.calledOnce;
    expect(logger.info).to.have.been.calledWith('System solved');
    expect(logger.warn).to.not.have.been.called;
  });

  it('результат записується в FakeCache', function () {
    solver.solve(A, b);

    expect(cache.size).to.equal(1);
  });

  it('spy на inverse(): реальний метод працює, але його виклики підраховуються', function () {
    const inverse = sinon.spy(A, 'inverse');

    const x = solver.solve(A, b);

    expectCloseMatrix(x, [[0.8], [1.4]]);
    expect(inverse).to.have.been.calledOnce;
  });

  it('повторне розв’язання тієї самої системи бере результат з кешу', function () {
    const inverse = sinon.spy(A, 'inverse');

    const first = solver.solve(A, b);
    const second = solver.solve(A, b);

    expect(second).to.equal(first);
    expect(inverse).to.have.been.calledOnce;
    expect(logger.info).to.have.been.calledTwice;
    expect(logger.info).to.have.been.calledWith('Cache hit');
  });

  it('кеш працює за вмістом матриць, а не за посиланням на об’єкт', function () {
    const first = solver.solve(A, b);
    const second = solver.solve(new Matrix(A.toArray()), new Matrix(b.toArray()));

    expect(second).to.equal(first);
  });

  it('вироджена система: warn викликається, info — ні, кеш порожній', function () {
    const singular = new Matrix([[1, 2], [2, 4]]);

    expect(() => solver.solve(singular, b)).to.throw(/singular/i);

    expect(logger.warn).to.have.been.calledOnce;
    expect(logger.warn).to.have.been.calledWith('Matrix is singular');
    expect(logger.info).to.not.have.been.called;
    expect(cache.size).to.equal(0);
  });

  it('помилка inverse() не потрапляє в кеш і не логується як успіх', function () {
    sinon.stub(A, 'inverse').throws(new Error('boom'));

    expect(() => solver.solve(A, b)).to.throw('boom');

    expect(cache.size).to.equal(0);
    expect(logger.info).to.not.have.been.called;
  });

  it('працює без логера та кешу (залежності за замовчуванням)', function () {
    const plain = new LinearSolver();

    expectCloseMatrix(plain.solve(A, b), [[0.8], [1.4]]);
  });
});
