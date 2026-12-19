import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shuffle, isPass } from '../src/utils/format.js';

test('shuffle keeps every item and leaves the input alone', () => {
  const items = [1, 2, 3, 4, 5];
  assert.deepEqual(shuffle(items).sort(), items);
  assert.deepEqual(items, [1, 2, 3, 4, 5]);
  assert.deepEqual(shuffle([]), []);
});

test('isPass uses the minimum score, else more than half', () => {
  assert.equal(isPass(5, 10, null), false);
  assert.equal(isPass(6, 10, null), true);
  assert.equal(isPass(8, 10, 8), true);
  assert.equal(isPass(7, 10, 8), false);
  assert.equal(isPass(3, 3, 8), true);
});
