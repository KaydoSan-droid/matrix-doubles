'use strict';

const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');

// Підключаємо твердження sinon-chai: expect(spy).to.have.been.calledOnce тощо
chai.use(sinonChai);

// Root hooks: виконуються для всіх тестів у всіх файлах (root suite).
// Після кожного тесту повертаємо оригінальні методи, підмінені stub/spy/mock.
exports.mochaHooks = {
  afterEach() {
    sinon.restore();
  },
};
