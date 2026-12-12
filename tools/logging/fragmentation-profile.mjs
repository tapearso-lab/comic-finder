import { createActivityCrypto } from './crypto.mjs';
import { batchReader, batchWriter } from './batch-prototype.mjs';
import { fixture, password, vault } from '../../tests/activity-crypto-fixtures.mjs';

export function distribution(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const p = percentile => sorted[Math.ceil(percentile * sorted.length) - 1] ?? null;
  return { n: sorted.length, p50: p(.5), p95: p(.95), max: sorted.at(-1) ?? null };
}

export async function profileNative() {
  const protocol = createActivityCrypto();
  const descriptor = await protocol.setup(password, vault);
  const write = await batchWriter(descriptor, vault.namespace);
  const group = await write(Array.from({ length: 32 }, (_, i) => fixture('searchActivity', i + 1)));
  const samples = {};
  const profile = (stage, duration) => (samples[stage] ??= []).push(duration);
  const reader = await batchReader(descriptor, vault.namespace, password, () => true, { profile });
  for (let i = 0; i < 16; i++) {
    const view = await reader.openBatch(group.header);
    for (const row of group.rows) await view.open(row);
    view.close();
  }
  reader.lock();

  const cryptoApi = crypto.subtle;
  const raw = crypto.getRandomValues(new Uint8Array(32));
  for (let i = 0; i < 128; i++) {
    const start = performance.now();
    await cryptoApi.importKey('raw', raw, 'AES-KW', false, ['unwrapKey']);
    profile('standaloneRawImport', performance.now() - start);
  }
  raw.fill(0);

  // Compare an equivalent native RSA decrypt, independently of key import in unwrapKey.
  const pair = await protocol.generatePair();
  const keyBytes = crypto.getRandomValues(new Uint8Array(32));
  const rsa = { name: 'RSA-OAEP' };
  const wrapped = await cryptoApi.encrypt(rsa, pair.publicKey, keyBytes);
  keyBytes.fill(0);
  for (const width of [1, 4, 8, 16]) {
    for (let sample = 0; sample < 3; sample++) {
      const start = performance.now();
      for (let i = 0; i < 64; i += width) {
        await Promise.all(Array.from({ length: width }, async () => {
          const plain = await cryptoApi.decrypt(rsa, pair.privateKey, wrapped);
          new Uint8Array(plain).fill(0);
        }));
      }
      profile('rsaOnly64Width' + width, performance.now() - start);
    }
  }

  // Candidate KEM screen. Includes native ECDH and key import/derivation, excludes payload and password.
  try {
    const x25519 = { name: 'X25519' };
    const recipient = await cryptoApi.generateKey(x25519, false, ['deriveBits']);
    const points = [];
    const info = new TextEncoder().encode('comic-finder/experimental/header-kem/x25519');
    for (let i = 0; i < 128; i++) {
      const ephemeral = await cryptoApi.generateKey(x25519, false, ['deriveBits']);
      points.push(await cryptoApi.exportKey('raw', ephemeral.publicKey));
    }
    for (let sample = 0; sample < 5; sample++) {
      const start = performance.now();
      for (let i = 0; i < points.length; i += 8) {
        await Promise.all(points.slice(i, i + 8).map(async point => {
          const ephemeral = await cryptoApi.importKey('raw', point, x25519, false, []);
          const shared = new Uint8Array(await cryptoApi.deriveBits({ ...x25519, public: ephemeral },
            recipient.privateKey, 256));
          try {
            const material = await cryptoApi.importKey('raw', shared, 'HKDF', false, ['deriveKey']);
            await cryptoApi.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info },
              material, { name: 'AES-KW', length: 256 }, false, ['unwrapKey']);
          } finally {
            shared.fill(0);
          }
        }));
      }
      profile('x25519_128_headers_before_unwrap', performance.now() - start);
    }
  } catch (error) {
    return { ...Object.fromEntries(Object.entries(samples).map(([key, values]) => [key, distribution(values)])),
      x25519Unavailable: error.name };
  }
  return Object.fromEntries(Object.entries(samples).map(([key, values]) => [key, distribution(values)]));
}
