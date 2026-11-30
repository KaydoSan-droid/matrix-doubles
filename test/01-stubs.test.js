'use strict';

const { expect } = require('chai');
const sinon = require('sinon');
const Matrix = require('../src/matrix');
const LinearSolver = require('../src/linear-solver');

// STUB: підміняємо методи Matrix заздалегідь заданими відповідями
describe('Stub: заглушки методів Matrix', function () {
  let A;
  let b;
  let solver;

  beforeEach(function () {
    A = new Matrix([[2, 1], [1, 3]]);
    b = new Matrix([[3], [5]]);
    solver = new LinearSolver();
  });

  it('determinant() повертає 0 → solve кидає помилку, inverse() не викликається', function () {
    sinon.stub(A, 'determinant').returns(0);
    const inverse = sinon.stub(A, 'inverse');

    expect(() => solver.solve(A, b)).to.throw(Error, /singular/i);
    expect(inverse).to.not.have.been.called;
  });

  it('результат solve визначається заглушкою inverse(), а не реальною матрицею', function () {
    sinon.stub(A, 'inverse').returns(Matrix.identity(2));

    const x = solver.solve(A, b);

    expect(x.toArray()).to.deep.equal([[3], [5]]);
  });

  it('onFirstCall/onSecondCall: помилка при першому виклику, успіх при другому', function () {
    const inverse = sinon.stub(A, 'inverse');
    inverse.onFirstCall().throws(new Error('temporary failure'));
    inverse.onSecondCall().returns(Matrix.identity(2));

    expect(() => solver.solve(A, b)).to.throw('temporary failure');
    expect(solver.solve(A, b).toArray()).to.deep.equal([[3], [5]]);
    expect(inverse).to.have.been.calledTwice;
  });

  it('withArgs: заглушка повертає різні дані для різних аргументів', function () {
    const get = sinon.stub(A, 'get');
    get.withArgs(0, 0).returns(100);
    get.withArgs(1, 1).returns(200);

    expect(A.get(0, 0)).to.equal(100);
    expect(A.get(1, 1)).to.equal(200);
  });

  it('determinant() викликається раніше за inverse() (sinon-chai: calledBefore)', function () {
    const determinant = sinon.stub(A, 'determinant').returns(5);
    const inverse = sinon.stub(A, 'inverse').returns(Matrix.identity(2));

    solver.solve(A, b);

    expect(determinant).to.have.been.calledBefore(inverse);
  });

  it('після sinon.restore() методи знову працюють по-справжньому', function () {
    sinon.stub(A, 'determinant').returns(999);
    expect(A.determinant()).to.equal(999);

    sinon.restore();

    expect(A.determinant()).to.be.closeTo(5, 1e-9);
  });
});
