'use strict';

const { expect } = require('chai');
const sinon = require('sinon');
const Matrix = require('../src/matrix');
const LinearSolver = require('../src/linear-solver');
const FakeCache = require('./doubles/fake-cache');

// MOCK: заздалегідь задаємо очікування щодо викликів і перевіряємо їх через verify()
describe('Mock: очікування викликів методів Matrix', function () {
  let A;
  let b;
  let inverseMatrix;
  let solution;
  let solver;

  beforeEach(function () {
    A = new Matrix([[2, 1], [1, 3]]);
    b = new Matrix([[3], [5]]);
    inverseMatrix = new Matrix([[0.6, -0.2], [-0.2, 0.4]]);
    solution = new Matrix([[0.8], [1.4]]);
    solver = new LinearSolver();
  });

  describe('solve()', function () {
    it('викликає determinant → inverse → multiply(b), кожен рівно один раз', function () {
      const mockA = sinon.mock(A);
      const mockInverse = sinon.mock(inverseMatrix);
      mockA.expects('determinant').once().returns(5);
      mockA.expects('inverse').once().returns(inverseMatrix);
      mockInverse.expects('multiply').once().withExactArgs(b).returns(solution);

      const result = solver.solve(A, b);

      expect(result).to.equal(solution);
      mockA.verify();
      mockInverse.verify();
    });

    it('для виродженої матриці inverse() не викликається взагалі', function () {
      const mockA = sinon.mock(A);
      mockA.expects('determinant').once().returns(0);
      mockA.expects('inverse').never();

      expect(() => solver.solve(A, b)).to.throw(/singular/i);

      mockA.verify();
    });

    it('при влученні в кеш методи determinant() та inverse() не викликаються', function () {
      const cachedSolver = new LinearSolver({ cache: new FakeCache() });
      const first = cachedSolver.solve(A, b); // реальне обчислення заповнює кеш

      const mockA = sinon.mock(A);
      mockA.expects('determinant').never();
      mockA.expects('inverse').never();

      const second = cachedSolver.solve(A, b);

      expect(second).to.equal(first);
      mockA.verify();
    });
  });

  describe('verify()', function () {
    it('викликає A.multiply(x), потім .subtract(b); мала нев’язка → true', function () {
      const Ax = new Matrix([[3], [5]]);
      const mockA = sinon.mock(A);
      const mockAx = sinon.mock(Ax);
      mockA.expects('multiply').once().withExactArgs(solution).returns(Ax);
      mockAx.expects('subtract').once().withExactArgs(b).returns(new Matrix([[0], [1e-12]]));

      expect(solver.verify(A, solution, b)).to.be.true;

      mockA.verify();
      mockAx.verify();
    });

    it('велика нев’язка → false', function () {
      const Ax = new Matrix([[3], [5]]);
      sinon.mock(A).expects('multiply').once().returns(Ax);
      sinon.mock(Ax).expects('subtract').once().returns(new Matrix([[0], [0.5]]));

      expect(solver.verify(A, solution, b)).to.be.false;
    });
  });

  describe('поведінка самого mock', function () {
    it('кидає помилку одразу, якщо метод викликано з неочікуваними аргументами', function () {
      const mockA = sinon.mock(A);
      mockA.expects('multiply').once().withExactArgs(solution).returns(new Matrix([[0], [0]]));
      const other = new Matrix([[9], [9]]);

      expect(() => solver.verify(A, other, b)).to.throw();
    });

    it('verify() кидає помилку, якщо очікуваний виклик не відбувся', function () {
      const mockA = sinon.mock(A);
      mockA.expects('inverse').once();

      expect(() => mockA.verify()).to.throw();
    });

    it('verify() кидає помилку, якщо метод викликано частіше, ніж очікувалось', function () {
      const mockA = sinon.mock(A);
      mockA.expects('determinant').once().returns(5);

      A.determinant();

      expect(() => A.determinant()).to.throw();
    });
  });
});
