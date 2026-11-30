# matrix-doubles

Лабораторна робота №3. Тестові дублі (Test Doubles): **Fake**, **Stub**, **Mock** (та Spy)
на основі бібліотек **Mocha**, **Chai**, **Sinon** і **Sinon-Chai**.

Об'єкт тестування — розв'язувач систем лінійних алгебраїчних рівнянь `LinearSolver`
(`src/linear-solver.js`), який працює з класом `Matrix` з лабораторної роботи №2
(`src/matrix.js`) і має залежності: логер та кеш.

## Запуск

```bash
npm install
npm test
```

## Що розв'язує `LinearSolver`

| Метод | Опис | Методи `Matrix` |
| --- | --- | --- |
| `solve(A, b)` | розв'язок через обернену матрицю, з кешем і логуванням | `determinant`, `inverse`, `multiply` |
| `solveGauss(A, b)` | метод Гауса з вибором головного елемента | `toArray`, `get` |
| `verify(A, x, b)` | перевірка розв'язку за нев'язкою A·x − b | `multiply`, `subtract`, `toArray` |

## Де які тестові дублі використано

| Дубль | Файл | Приклад |
| --- | --- | --- |
| **Fake** (робоча спрощена реалізація) | `test/doubles/fake-cache.js` | `FakeCache` на основі `Map` замість реального сховища |
| **Fake** (`sinon.fake`) | `test/03-fakes-and-spies.test.js` | логер `{ info: sinon.fake(), warn: sinon.fake() }` |
| **Stub** | `test/01-stubs.test.js` | `sinon.stub(A, 'determinant').returns(0)`, `onFirstCall`, `withArgs` |
| **Mock** | `test/02-mocks.test.js` | `sinon.mock(A).expects('inverse').once()` + `mock.verify()` |
| **Spy** | `test/03-fakes-and-spies.test.js` | `sinon.spy(A, 'inverse')` — реальний метод + облік викликів |

`test/04-gauss.test.js` перевіряє алгоритм Гауса на реальних об'єктах, без дублів.
`test/helpers/setup.js` підключає `sinon-chai` і повертає оригінальні методи після кожного тесту
(`sinon.restore()` у root hook).

## Структура

```
src/            matrix.js, linear-solver.js
test/           00-fake-cache … 04-gauss .test.js
test/doubles/   fake-cache.js
test/helpers/   setup.js, assertions.js
.mocharc.json   конфігурація Mocha
```
