import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { zipStore } from '../src/lib/zip.js';

describe('store zip writer', () => {
  it('writes a zip signature and stores file names', () => {
    const zip = zipStore([
      { name: 'page-001.pdf', data: new Uint8Array([1, 2, 3]) },
      { name: 'page-002.pdf', data: new Uint8Array([4, 5]) }
    ]);
    const raw = Buffer.from(zip);
    assert.equal(raw.subarray(0, 4).toString('binary'), 'PK\u0003\u0004');
    assert.equal(raw.includes(Buffer.from('page-001.pdf')), true);
    assert.equal(raw.includes(Buffer.from('page-002.pdf')), true);
    assert.equal(raw.subarray(raw.length - 22, raw.length - 18).toString('binary'), 'PK\u0005\u0006');
  });
});
