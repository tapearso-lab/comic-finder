import assert from 'node:assert/strict';
import { createActivityCrypto } from '../tools/logging/crypto.mjs';
import { batchReader, batchWriter } from '../tools/logging/batch-prototype.mjs';
import { fixture, password, vault } from './activity-crypto-fixtures.mjs';

const setup = createActivityCrypto();
const descriptor = await setup.setup(password, vault);
const wrappingIVs = new WeakMap();
const keysSeen = new WeakSet();
const publicOnly = { getRandomValues: crypto.getRandomValues.bind(crypto), subtle: {
  importKey: crypto.subtle.importKey.bind(crypto.subtle),
  digest: crypto.subtle.digest.bind(crypto.subtle),
  encrypt: crypto.subtle.encrypt.bind(crypto.subtle),
  generateKey: crypto.subtle.generateKey.bind(crypto.subtle),
  wrapKey(format, key, wrapping, algorithm) {
    assert.equal(wrapping.extractable, false);
    assert.deepEqual(wrapping.usages, ['wrapKey']);
    assert(!keysSeen.has(key));
    keysSeen.add(key);
    if (algorithm.name === 'AES-GCM') {
      const used = wrappingIVs.get(wrapping) ?? new Set();
      const iv = Array.from(algorithm.iv).join(',');
      assert(!used.has(iv));
      used.add(iv);
      wrappingIVs.set(wrapping, used);
    }
    return crypto.subtle.wrapKey(format, key, wrapping, algorithm);
  },
} };
const write = await batchWriter(descriptor, vault.namespace, { crypto: publicOnly });
const input = [fixture('searchActivity', 1, true), fixture('searchActivity', 2, true)];
await assert.rejects(batchReader(descriptor, vault.namespace, 'wrong password'));
for (const algorithm of ['AES-KW', 'AES-GCM']) {
  const [first, second] = await Promise.all([write(input, algorithm), write(input, algorithm)]);
  assert.notEqual(first.header.id, second.header.id);
  assert.notDeepEqual(first.header.wrappedKey, second.header.wrappedKey);
  assert.notDeepEqual(first.rows[0].wrapped, first.rows[1].wrapped);
  assert.notDeepEqual(first.rows[0].iv, first.rows[1].iv);
  assert(!JSON.stringify(first).includes('SYNTHETIC-SECRET'));
  assert.deepEqual(Object.keys(first.header), ['version', 'id', 'store', 'algorithm', 'wrappedKey']);

  let unlocked = true;
  const reader = await batchReader(descriptor, vault.namespace, password, () => unlocked);
  const open = await reader.openBatch(first.header);
  assert.deepEqual(await open.open(first.rows[0]), input[0].payload);
  assert.deepEqual(await open.open(first.rows[1]), input[1].payload);
  for (const edit of [
    row => { row.metadata.id = 'b'.repeat(32); },
    row => { row.metadata.size++; },
    row => { row.ordinal++; },
    row => { row.wrapped[0] ^= 1; },
    row => { row.ciphertext[row.ciphertext.length - 1] ^= 1; },
    row => { row.iv[0] ^= 1; },
  ]) {
    const row = structuredClone(first.rows[0]);
    edit(row);
    await assert.rejects(open.open(row));
  }
  await assert.rejects(open.open(second.rows[0]));
  const badHeader = structuredClone(first.header);
  badHeader.id = 'a'.repeat(32);
  await assert.rejects(reader.openBatch(badHeader));
  await assert.rejects(open.open(first.rows[0]));
  const changedHeader = structuredClone(first.header);
  changedHeader.algorithm = algorithm === 'AES-KW' ? 'AES-GCM' : 'AES-KW';
  await assert.rejects(reader.openBatch(changedHeader));
  await assert.rejects(write([input[0], fixture('diagnostics')], algorithm));
  const broken = structuredClone(input[1]);
  broken.payload.submittedAt = 'malformed';
  await assert.rejects(write([input[0], broken], algorithm));

  // A partial deletion does not rewrite the header or surviving rows. A scrub creates a new batch.
  const partial = await reader.openBatch(first.header);
  assert.deepEqual(await partial.open(first.rows[1]), input[1].payload);
  const cleaned = structuredClone(input[0]);
  delete cleaned.payload.results[0].url;
  const scrub = await write([cleaned], algorithm);
  const reopened = await reader.openBatch(scrub.header);
  assert.deepEqual(await reopened.open(scrub.rows[0]), cleaned.payload);
  const pending = reopened.open(scrub.rows[0]);
  unlocked = false;
  await assert.rejects(pending);
  reader.lock();
  await assert.rejects(reader.openBatch(first.header));
  const stillRecording = await write([fixture('searchActions')], algorithm);
  assert.equal(stillRecording.rows.length, 1);

  // Rewrapping only the vault descriptor preserves batch and row ciphertext.
  const rewrapped = await setup.rewrap(descriptor, vault.namespace, password, 'Synthetic changed password');
  const after = await batchReader(rewrapped, vault.namespace, 'Synthetic changed password');
  const batch = await after.openBatch(first.header);
  assert.deepEqual(await batch.open(first.rows[1]), input[1].payload);
  after.lock();
}
console.log('Passed: AES-KW and AES-GCM synthetic batch security fixtures.');
