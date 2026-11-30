'use strict';

const Matrix = require('./matrix');

const SINGULAR_EPS = 1e-12;
const SINGULAR_MESSAGE = 'System has no unique solution: matrix is singular';

// Логер за замовчуванням нічого не робить
const silentLogger = { info() {}, warn() {} };

/**
 * Розв'язувач систем лінійних алгебраїчних рівнянь (СЛАР) A·x = b.
 *
 * Залежності передаються ззовні, тому в тестах їх можна замінити дублями:
 *  - logger — об'єкт з методами info(message) та warn(message);
 *  - cache  — об'єкт з методами has(key), get(key), set(key, value).
 */
class LinearSolver {
  constructor({ logger = silentLogger, cache = null } = {}) {
    this.logger = logger;
    this.cache = cache;
  }

  /**
   * Розв'язує систему через обернену матрицю: x = A^-1 · b.
   * Використовує методи Matrix: determinant(), inverse(), multiply().
   * @returns {Matrix} стовпець невідомих
   */
  solve(A, b) {
    this._assertSystem(A, b);

    const key = this._cacheKey(A, b);
    if (this.cache && this.cache.has(key)) {
      this.logger.info('Cache hit');
      return this.cache.get(key);
    }

    if (Math.abs(A.determinant()) < SINGULAR_EPS) {
      this.logger.warn('Matrix is singular');
      throw new Error(SINGULAR_MESSAGE);
    }

    const x = A.inverse().multiply(b);

    if (this.cache) this.cache.set(key, x);
    this.logger.info('System solved');
    return x;
  }

  /**
   * Розв'язує систему методом Гауса з вибором головного елемента:
   * прямий хід (зведення до трикутного вигляду) і зворотна підстановка.
   * @returns {Matrix} стовпець невідомих
   */
  solveGauss(A, b) {
    this._assertSystem(A, b);
    const n = A.rows;
    // Розширена матриця [A | b]
    const a = A.toArray().map((row, i) => [...row, b.get(i, 0)]);

    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
      }
      if (Math.abs(a[pivot][col]) < SINGULAR_EPS) {
        throw new Error(SINGULAR_MESSAGE);
      }
      [a[col], a[pivot]] = [a[pivot], a[col]];
      for (let r = col + 1; r < n; r++) {
        const factor = a[r][col] / a[col][col];
        for (let c = col; c <= n; c++) {
          a[r][c] -= factor * a[col][c];
        }
      }
    }

    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
      let sum = a[i][n];
      for (let j = i + 1; j < n; j++) sum -= a[i][j] * x[j];
      x[i] = sum / a[i][i];
    }
    return new Matrix(x.map((v) => [v]));
  }

  /**
   * Перевіряє розв'язок: чи всі елементи нев'язки A·x − b не більші за eps.
   * Використовує методи Matrix: multiply(), subtract(), toArray().
   */
  verify(A, x, b, eps = 1e-9) {
    const residual = A.multiply(x).subtract(b).toArray();
    return residual.every((row) => row.every((v) => Math.abs(v) <= eps));
  }

  _assertSystem(A, b) {
    if (!(A instanceof Matrix) || !(b instanceof Matrix)) {
      throw new TypeError('A and b must be Matrix instances');
    }
    if (A.rows !== A.cols) {
      throw new RangeError('Coefficient matrix must be square');
    }
    if (b.cols !== 1 || b.rows !== A.rows) {
      throw new RangeError('b must be a column vector with the same number of rows as A');
    }
  }

  _cacheKey(A, b) {
    return JSON.stringify([A.toArray(), b.toArray()]);
  }
}

module.exports = LinearSolver;
