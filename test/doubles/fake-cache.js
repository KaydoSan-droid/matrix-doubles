'use strict';

/**
 * FAKE: робоча, але спрощена реалізація кешу.
 * Замість реального сховища (Redis, база даних) — звичайний Map у пам'яті.
 * Має той самий інтерфейс, що й виробничий кеш: has / get / set.
 */
class FakeCache {
  constructor() {
    this._store = new Map();
  }

  has(key) {
    return this._store.has(key);
  }

  get(key) {
    return this._store.get(key);
  }

  set(key, value) {
    this._store.set(key, value);
    return this;
  }

  get size() {
    return this._store.size;
  }
}

module.exports = FakeCache;
