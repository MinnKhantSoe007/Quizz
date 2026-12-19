import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categoryLink, parseCategoryLink } from '../src/utils/categoryLink.js';

test('category links round-trip and other links are ignored', () => {
  assert.equal(parseCategoryLink(categoryLink('aB3_x-9')), 'aB3_x-9');
  for (const url of [null, '', 'exp+quiz://x', 'quizlab://category/', 'quizlab://category/a/b', 'quizlab://category/a?x=1']) {
    assert.equal(parseCategoryLink(url), null);
  }
});
