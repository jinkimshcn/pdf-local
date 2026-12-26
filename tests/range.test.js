import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { invertPages, parsePageRanges } from '../src/lib/range.js';

describe('page range parser', () => {
  it('parses mixed ranges and singles in written order', () => {
    const result = parsePageRanges('1-3, 5, 8-10', 12);
    assert.equal(result.ok, true);
    assert.deepEqual(result.pages, [1, 2, 3, 5, 8, 9, 10]);
  });

  it('accepts reversed ranges, extra spaces, and the all keyword', () => {
    assert.deepEqual(parsePageRanges('5-3', 6).pages, [3, 4, 5]);
    assert.deepEqual(parsePageRanges('  2 , 4 - 5 ', 6).pages, [2, 4, 5]);
    assert.deepEqual(parsePageRanges('all', 3).pages, [1, 2, 3]);
    assert.deepEqual(parsePageRanges('ALL', 2).pages, [1, 2]);
  });

  it('drops duplicate pages while keeping first appearance', () => {
    assert.deepEqual(parsePageRanges('1, 1-2, 2', 4).pages, [1, 2]);
  });

  it('rejects empty, zero, out-of-range, and invalid tokens', () => {
    assert.equal(parsePageRanges('', 4).error, 'empty');
    assert.equal(parsePageRanges('   ', 4).error, 'empty');
    assert.equal(parsePageRanges('0', 4).error, 'out-of-range');
    assert.equal(parsePageRanges('1-9', 4).error, 'out-of-range');
    assert.equal(parsePageRanges('2-', 4).error, 'invalid-token');
    assert.equal(parsePageRanges('1,,2', 4).error, 'empty-token');
    assert.equal(parsePageRanges('a-b', 4).error, 'invalid-token');
    assert.equal(parsePageRanges('1-3', 0).error, 'invalid-page-count');
  });

  it('inverts a selection for delete', () => {
    assert.deepEqual(invertPages([2, 4], 5), [1, 3, 5]);
  });
});
