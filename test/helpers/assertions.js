'use strict';

const { expect } = require('chai');

// Порівняння матриці з очікуваним двовимірним масивом із похибкою
function expectCloseMatrix(actual, expected, eps = 1e-9) {
  const a = actual.toArray();
  expect(a).to.have.lengthOf(expected.length);
  a.forEach((row, i) => {
    expect(row).to.have.lengthOf(expected[i].length);
    row.forEach((value, j) => {
      expect(value).to.be.closeTo(expected[i][j], eps);
    });
  });
}

module.exports = { expectCloseMatrix };
