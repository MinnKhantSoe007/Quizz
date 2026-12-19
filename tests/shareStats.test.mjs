import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shareStats, MAX_BARS } from '../src/utils/shareStats.js';

test('one attempt claims no personal best', () => {
  assert.equal(shareStats([80]).headline, 'First try done');
  assert.equal(shareStats([40]).isLow, true);
});

test('headline follows the scores', () => {
  assert.equal(shareStats([60, 90]).headline, 'New personal best');
  assert.equal(shareStats([90, 60]).headline, 'My best score');
  assert.equal(shareStats([20, 30]).headline, 'Still climbing');
  assert.equal(shareStats([100, 0]).headline, 'Perfect score');
});

test('long histories show the latest bars but count every attempt', () => {
  const stats = shareStats([99, ...Array(247).fill(50)]);
  assert.equal(stats.bars.length, MAX_BARS);
  assert.equal(stats.attempts, 248);
  assert.equal(stats.best, 99);
});
