'use strict';

const { expect } = require('chai');
const Matrix = require('../src/matrix');
const LinearSolver = require('../src/linear-solver');
const { expectCloseMatrix } = require('./helpers/assertions');

// Алгоритм перевіряється на реальних об'єктах, без тестових дублів
describe('LinearSolver.solveGauss (без дублів)', function () {
  let solver;

  beforeEach(function () {
    solver = new LinearSolver();
  });

  it('розв’язує систему 2x2: x + y = 3, x - y = 1', function () {
    const A = new Matrix([[1, 1], [1, -1]]);
    const b = new Matrix([[3], [1]]);
    expectCloseMatrix(solver.solveGauss(A, b), [[2], [1]]);
  });

  it('розв’язує систему 3x3 з розв’язком (2, 3, -1)', function () {
    const A = new Matrix([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]]);
    const b = new Matrix([[8], [-11], [-3]]);
    expectCloseMatrix(solver.solveGauss(A, b), [[2], [3], [-1]]);
  });

  it('виконує перестановку рядків, якщо головний елемент дорівнює нулю', function () {
    const A = new Matrix([[0, 1], [1, 0]]);
    const b = new Matrix([[1], [2]]);
    expectCloseMatrix(solver.solveGauss(A, b), [[2], [1]]);
  });

  it('кидає Error для виродженої матриці', function () {
    const A = new Matrix([[1, 2], [2, 4]]);
    const b = new Matrix([[1], [2]]);
    expect(() => solver.solveGauss(A, b)).to.throw(Error, /singular/i);
  });

  it('не змінює вхідні матриці', function () {
    const A = new Matrix([[2, 1], [1, 3]]);
    const b = new Matrix([[3], [5]]);
    solver.solveGauss(A, b);
    expect(A.toArray()).to.deep.equal([[2, 1], [1, 3]]);
    expect(b.toArray()).to.deep.equal([[3], [5]]);
  });

  it('збігається з розв’язком через обернену матрицю (solve)', function () {
    const A = new Matrix([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]]);
    const b = new Matrix([[8], [-11], [-3]]);
    expectCloseMatrix(solver.solve(A, b), solver.solveGauss(A, b).toArray());
  });

  it('кидає TypeError, якщо аргументи не є Matrix', function () {
    expect(() => solver.solveGauss([[1]], [[1]])).to.throw(TypeError);
  });

  it('кидає RangeError для неквадратної матриці коефіцієнтів', function () {
    const A = new Matrix([[1, 2, 3], [4, 5, 6]]);
    const b = new Matrix([[1], [2]]);
    expect(() => solver.solveGauss(A, b)).to.throw(RangeError);
  });

  it('кидає RangeError, якщо b не є стовпцем потрібної висоти', function () {
    const A = new Matrix([[1, 0], [0, 1]]);
    expect(() => solver.solveGauss(A, new Matrix([[1], [2], [3]]))).to.throw(RangeError);
    expect(() => solver.solveGauss(A, new Matrix([[1, 2], [3, 4]]))).to.throw(RangeError);
  });
});
