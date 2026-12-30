import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { collectReceipt, verifyEvidence } from './receipt.mjs';

const bytes = new TextEncoder().encode('cedar | 2026-03-01T12:00:00Z | 3 changes');
const ref = createHash('sha256').update(bytes).digest('hex');

test('receipt contains only the exact input digest', async () => {
  assert.deepEqual(await collectReceipt(bytes), { input_sha256: ref });
  assert.equal((await verifyEvidence(bytes, ref.toUpperCase())).status, 'MATCH');
});
test('byte changes and newlines are detected', async () => {
  for (const changed of [bytes.slice(1), Uint8Array.of(...bytes,10), Uint8Array.of(...bytes,13,10)]) {
    assert.equal((await verifyEvidence(changed, ref)).status, 'CHANGED');
  }
});
test('missing, malformed or nontext reference cannot pass', async () => {
  for (const value of [null, undefined, false, {}, [ref], '', ref.slice(1), 'x'.repeat(64), ref+' ']) {
    assert.equal((await verifyEvidence(bytes, value)).status, 'UNKNOWN');
  }
});
test('invalid or oversized evidence produces no receipt', async () => {
  for (const value of [null, undefined, {}, 'cedar', new Uint8Array(), new Uint8Array(1048577)]) {
    assert.deepEqual(await verifyEvidence(value, ref), { status:'UNKNOWN', receipt:null });
  }
});
test('only the selected range is collected', async () => {
  const data = Uint8Array.of(9,...bytes,8);
  assert.equal((await verifyEvidence(data.subarray(1,-1), ref)).status, 'MATCH');
});
test('a fixed receipt does not follow later input edits', async () => {
  const data = bytes.slice();
  const receipt = await collectReceipt(data);
  data[0] = 0;
  assert.equal((await verifyEvidence(data, receipt.input_sha256)).status, 'CHANGED');
  assert.equal(receipt.input_sha256, ref);
});
