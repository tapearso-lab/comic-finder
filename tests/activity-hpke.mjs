import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { hpkeContext, hpkeReader, hpkeVault, hpkeWriter } from '../tools/logging/hpke.mjs';
import { exportParts } from '../tools/logging/hpke-export.mjs';
import { fixture, password, vault } from './activity-crypto-fixtures.mjs';

const vector = JSON.parse(await readFile(new URL('./activity-hpke-vector.json', import.meta.url), 'utf8'));
const hex = text => Uint8Array.from(Buffer.from(text, 'hex'));
assert.deepEqual([vector.mode, vector.kem_id, vector.kdf_id, vector.aead_id], [0, 32, 1, 2]);
const raw = Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), hex(vector.skRm)]);
const secret = await crypto.subtle.importKey('pkcs8', raw, 'X25519', false, ['deriveBits']);
const vectorContext = await hpkeContext(hex(vector.info));
assert.deepEqual(await vectorContext.open(secret, hex(vector.pkRm), hex(vector.encryption.aad),
  hex(vector.enc), hex(vector.encryption.ct)), hex(vector.encryption.pt));
for (const point of [new Uint8Array(31), new Uint8Array(33), new Uint8Array(32),
  Uint8Array.of(1, ...new Uint8Array(31))]) {
  await assert.rejects(vectorContext.open(secret, hex(vector.pkRm), hex(vector.encryption.aad),
    point, hex(vector.encryption.ct)));
}

const otherInfo = await hpkeContext(hex(vector.info + 'ff'));
await assert.rejects(otherInfo.open(secret, hex(vector.pkRm), hex(vector.encryption.aad),
  hex(vector.enc), hex(vector.encryption.ct)));
await assert.rejects(vectorContext.open(secret, hex(vector.pkRm), hex(vector.encryption.aad + 'ff'),
  hex(vector.enc), hex(vector.encryption.ct)));
const prototype = Object.getPrototypeOf(crypto.subtle);
const nativeDerive = prototype.deriveBits;
try {
  prototype.deriveBits = async () => new ArrayBuffer(32);
  await assert.rejects(vectorContext.open(secret, hex(vector.pkRm), hex(vector.encryption.aad),
    hex(vector.enc), hex(vector.encryption.ct)));
  prototype.deriveBits = async () => { throw new DOMException('Fixture unsupported', 'NotSupportedError'); };
  await assert.rejects(vectorContext.open(secret, hex(vector.pkRm), hex(vector.encryption.aad),
    hex(vector.enc), hex(vector.encryption.ct)), { name: 'NotSupportedError' });
} finally {
  prototype.deriveBits = nativeDerive;
}

const descriptor = await hpkeVault.setup(password, vault);
const write = await hpkeWriter(descriptor, vault.namespace);
await assert.rejects(hpkeWriter(descriptor, '/other'));
await assert.rejects(hpkeReader(descriptor, vault.namespace, 'incorrect'));
await assert.rejects(hpkeReader({ ...descriptor, revision: 9 }, vault.namespace, password));
await assert.rejects(hpkeReader({ ...descriptor, iterations: 599999 }, vault.namespace, password));
let current = true;
const reader = await hpkeReader(descriptor, vault.namespace, password, () => current);
const original = fixture('searchActivity', 1, true);
const sealed = await write(original);
const again = await write(original);
assert.notDeepEqual(sealed.enc, again.enc);
assert.notDeepEqual(sealed.ciphertext, again.ciphertext);
assert(!JSON.stringify(sealed).includes('SYNTHETIC-SECRET'));
assert(!JSON.stringify(descriptor).includes(password));
assert.deepEqual(await reader.open(sealed), original.payload);
for (const mutate of [
  row => { row.ciphertext[0] ^= 1; },
  row => { row.ciphertext[row.ciphertext.length - 1] ^= 1; },
  row => { row.enc = again.enc; },
  row => { row.metadata.id = 'b'.repeat(32); },
  row => { row.metadata.timestamp = '2026-12-12T18:00:00.000Z'; },
  row => { row.metadata.size++; },
  row => { row.version = 3; },
  row => { row.unknown = true; },
]) {
  const changed = structuredClone(sealed);
  mutate(changed);
  await assert.rejects(reader.open(changed));
}
for (const store of ['searchActions', 'diagnostics']) {
  const item = fixture(store);
  const row = await write(item);
  assert.deepEqual(await reader.open(row), item.payload);
  if (store === 'searchActions') row.metadata.parentId = 'b'.repeat(32);
  else row.metadata.severity = 'ERROR';
  await assert.rejects(reader.open(row));
}
const pending = reader.open(sealed);
current = false;
await assert.rejects(pending);
reader.lock();
await assert.rejects(reader.open(sealed));
const next = await hpkeVault.rewrap(descriptor, vault.namespace, password, 'new synthetic password');
assert.deepEqual(next.point, descriptor.point);
await assert.rejects(hpkeReader(next, vault.namespace, password));
const after = await hpkeReader(next, vault.namespace, 'new synthetic password');
assert.deepEqual(await after.open(sealed), original.payload);
after.lock();
await assert.rejects(hpkeVault.rewrap(descriptor, vault.namespace, password, 'never saved', () => false));
const wrongGeneration = await hpkeVault.setup(password, { ...vault, generation: 2 });
const other = await hpkeReader(wrongGeneration, vault.namespace, password);
await assert.rejects(other.open(sealed));
other.lock();
const csv = exportParts('csv');
csv.append([{ state: '=FORMULA()', code: 'test,"value"' }, { state: '  ＝FORMULA()' },
  { state: ' \tcell' }]);
const csvText = await csv.finish().text();
assert.match(csvText, /"'=FORMULA\(\)"/);
assert.match(csvText, /"'  ＝FORMULA\(\)"/);
assert.match(csvText, /"' \tcell"/);
const text = exportParts('txt');
text.append([{ state: 'no\u2028forged row' }]);
assert((await text.finish().text()).includes('no\\u2028forged row'));
const json = exportParts('json');
json.append([{ id: '1' }]);
json.append([{ id: '2' }]);
assert.equal(JSON.parse(await json.finish().text()).records.length, 2);
console.log('Passed: RFC-linked AES-256 HPKE vector, authenticated records, password/lock and serializers.');
