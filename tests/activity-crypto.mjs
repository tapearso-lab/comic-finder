import assert from 'node:assert/strict';
import { createActivityCrypto } from '../tools/logging/crypto.mjs';
import { fixture, password, vault } from './activity-crypto-fixtures.mjs';

const protocol = createActivityCrypto();
const baseline = await protocol.setup(password, vault);
const writer = await protocol.writer(baseline, vault.namespace);
const lockedOnly = createActivityCrypto({ crypto: {
  getRandomValues: globalThis.crypto.getRandomValues.bind(globalThis.crypto),
  subtle: Object.fromEntries(['digest', 'importKey', 'generateKey', 'encrypt', 'wrapKey']
    .map(method => [method, globalThis.crypto.subtle[method].bind(globalThis.crypto.subtle)])),
} });
const publicWriter = await lockedOnly.writer(baseline, vault.namespace);
const reader = await protocol.unlock(baseline, vault.namespace, password);
const records = [];

const encode = value => new TextEncoder().encode(value);
const subtle = crypto.subtle;

async function wrapper(descriptor) {
  const { salt, iv, version, namespace, generation, revision, fingerprint, iterations } = descriptor;
  const material = await subtle.importKey('raw', encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await subtle.deriveKey({ name: 'PBKDF2', salt, hash: 'SHA-256', iterations },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const additionalData = encode(JSON.stringify(['activity-descriptor', version, namespace,
    generation, revision, fingerprint, iterations, Buffer.from(salt).toString('hex')]));
  return { key, params: { name: 'AES-GCM', iv, additionalData, tagLength: 128 } };
}

async function unwrapRecordKey(envelope) {
  const { key, params } = await wrapper(baseline);
  const raw = await subtle.decrypt(params, key, baseline.wrappedPrivate);
  const rsa = await subtle.importKey('pkcs8', raw, { name: 'RSA-OAEP', hash: 'SHA-256' }, false,
    ['decrypt']);
  return Buffer.from(await subtle.decrypt({ name: 'RSA-OAEP',
    label: encode('comic-finder/activity/record-key/v1') }, rsa, envelope.wrappedKey));
}

for (const store of ['searchActivity', 'searchActions', 'diagnostics']) {
  const { routing, payload } = fixture(store, 1, true);
  const row = await publicWriter(routing, payload);
  records.push(row);
  assert.deepEqual(await reader.open(row), payload);
  const again = await writer(routing, payload);
  assert.notDeepEqual(again.iv, row.iv);
  assert.notDeepEqual(again.wrappedKey, row.wrappedKey);
  if (store === 'searchActivity') {
    assert.notDeepEqual(await unwrapRecordKey(row), await unwrapRecordKey(again));
  }
  assert(!JSON.stringify(row).includes('SYNTHETIC-SECRET'));
  assert(!Buffer.from(row.ciphertext).includes('SYNTHETIC-SECRET'));
  for (const mutate of [
    r => { r.ciphertext[0] ^= 1; },
    r => { r.ciphertext[r.ciphertext.length - 1] ^= 1; },
    r => { r.wrappedKey[0] ^= 1; },
    r => { r.iv[0] ^= 1; },
    r => { r.metadata.timestamp = '2026-12-12T18:00:00.000Z'; },
    r => { r.metadata.id = 'a'.repeat(32); },
    r => { r.metadata.size += 1; },
    r => { r.version += 1; },
  ]) {
    const changed = structuredClone(row);
    mutate(changed);
    await assert.rejects(reader.open(changed));
  }
}
const changedParent = structuredClone(records[1]);
changedParent.metadata.parentId = 'b'.repeat(32);
await assert.rejects(reader.open(changedParent));
const changedSeverity = structuredClone(records[2]);
changedSeverity.metadata.severity = 'WARN';
await assert.rejects(reader.open(changedSeverity));
assert(!JSON.stringify(baseline).includes(password));
await assert.rejects(protocol.unlock(baseline, vault.namespace, 'wrong'));
await assert.rejects(protocol.writer(baseline, '/other'));
for (const changes of [
  { version: 2 }, { iterations: 0 }, { iterations: 599999 }, { iterations: 600001 },
  { iterations: Infinity }, { salt: new Uint8Array(15) }, { iv: new Uint8Array(8) },
  { fingerprint: 'a'.repeat(64) }, { publicSpki: new Uint8Array(422) }, { algorithm: 'AES-CBC' },
  { revision: 2 },
]) {
  await assert.rejects(protocol.unlock({ ...baseline, ...changes }, vault.namespace, password));
}
const changedSecret = structuredClone(baseline);
changedSecret.wrappedPrivate[0] ^= 1;
await assert.rejects(protocol.unlock(changedSecret, vault.namespace, password));
const second = await protocol.setup(password, vault);
const secondReader = await protocol.unlock(second, vault.namespace, password);
await assert.rejects(secondReader.open(records[0]));
await assert.rejects(protocol.unlock({ ...baseline, publicSpki: second.publicSpki,
  fingerprint: second.fingerprint }, vault.namespace, password));
// Valid authenticated descriptor carrying the wrong PKCS#8 key reaches the pair challenge.
const originalWrapper = await wrapper(baseline);
const mismatchedPrivate = await subtle.decrypt(
  originalWrapper.params, originalWrapper.key, baseline.wrappedPrivate);
const mismatch = { ...baseline, publicSpki: second.publicSpki, fingerprint: second.fingerprint,
  salt: crypto.getRandomValues(new Uint8Array(16)), iv: crypto.getRandomValues(new Uint8Array(12)) };
const mismatchWrapper = await wrapper(mismatch);
mismatch.wrappedPrivate = new Uint8Array(await subtle.encrypt(
  mismatchWrapper.params, mismatchWrapper.key, mismatchedPrivate));
await assert.rejects(protocol.unlock(mismatch, vault.namespace, password));
const malformed = fixture('searchActions');
await assert.rejects(writer(malformed.routing, { ...malformed.payload, type: 'unknown' }));
await assert.rejects(writer({ ...malformed.routing, exposed: 'secret' }, malformed.payload));
const changedPassword = 'New synthetic passphrase';
const rewrapped = await protocol.rewrap(baseline, vault.namespace, password, changedPassword);
assert.equal(rewrapped.fingerprint, baseline.fingerprint);
assert.equal(rewrapped.generation, baseline.generation);
assert.equal(rewrapped.revision, baseline.revision + 1);
assert.notDeepEqual(rewrapped.salt, baseline.salt);
await assert.rejects(protocol.unlock(rewrapped, vault.namespace, password));
const changedReader = await protocol.unlock(rewrapped, vault.namespace, changedPassword);
assert.deepEqual(await changedReader.open(records[0]), fixture('searchActivity', 1, true).payload);
await assert.rejects(protocol.rewrap(baseline, vault.namespace, password, changedPassword, () => false));
let current = true;
const staleUnlock = protocol.unlock(baseline, vault.namespace, password, () => current);
current = false;
await assert.rejects(staleUnlock);
const inFlight = changedReader.open(records[0]);
changedReader.lock();
await assert.rejects(inFlight);
await assert.rejects(changedReader.open(records[0]));
assert.throws(() => createActivityCrypto({ secureContext: false }));
assert.throws(() => createActivityCrypto({ crypto: {} }));
console.log('Passed: activity crypto v1 security fixtures (three record classes).');
