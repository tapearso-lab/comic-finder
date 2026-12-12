// #081A-1 synthetic protocol experiment. No runtime imports or storage.
import { createActivityCrypto, validatePayload, validateRouting } from './crypto.mjs';

const encoder = new TextEncoder();
const encode = value => encoder.encode(JSON.stringify(value));
const decoder = new TextDecoder('utf-8', { fatal: true });
const widths = { 'AES-KW': 40, 'AES-GCM': 48 };
const subtle = () => globalThis.crypto.subtle;
const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const matches = (value, length) => value instanceof Uint8Array && value.length === length;
const symmetric = { name: 'AES-GCM', length: 256 };
const gcm = (iv, additionalData) => ({ name: 'AES-GCM', iv, additionalData, tagLength: 128 });
const batchVersion = 2;
const exact = (object, keys) => object && Object.getPrototypeOf(object) === Object.prototype &&
  Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));

function check(valid) {
  if (!valid) throw Error('Invalid synthetic batch envelope.');
}

function batchLabel(vault, batch) {
  return encode(['activity-batch', batch.version, vault.namespace, vault.generation, vault.fingerprint,
    batch.algorithm, batch.store, batch.id]);
}

function recordAAD(vault, batch, ordinal, m) {
  return encode(['activity-batch-row', batch.version, vault.namespace, vault.generation,
    vault.fingerprint, batch.algorithm, batch.id, ordinal, m.schemaVersion, m.store,
    m.id, m.parentId, m.timestamp, m.severity, m.size]);
}

// Each batch key is random. Its wrapping IV can be a deterministic unique ordinal within that batch.
function wrapIV(ordinal) {
  const iv = new Uint8Array(12);
  new DataView(iv.buffer).setUint32(8, ordinal);
  return iv;
}

// Versioned estimate: fixed database/index allowance plus canonical clear fields and binary data.
function headerBytes(batch) {
  return 128 + batch.wrappedKey.length + encode([batch.version, batch.algorithm, batch.store, batch.id]).length;
}

function rowBytes(batch, ordinal, metadata, plainSize) {
  return 128 + 12 + 16 + widths[batch.algorithm] + plainSize +
    encode([batch.version, batch.id, ordinal, { ...metadata, size: 0 }]).length;
}

function validateHeader(batch, expectedVersion = batchVersion) {
  check(exact(batch, ['version', 'id', 'store', 'algorithm', 'wrappedKey']) &&
    batch.version === expectedVersion && Object.hasOwn(widths, batch.algorithm) &&
    ['searchActivity', 'searchActions', 'diagnostics'].includes(batch.store) &&
    typeof batch.id === 'string' && /^[a-f0-9]{32}$/.test(batch.id) &&
    matches(batch.wrappedKey, expectedVersion === 3 ? 72 : 384));
}

export async function batchWriter(descriptor, mount, { crypto = globalThis.crypto, protocol = createActivityCrypto({ crypto }) } = {}) {
  const primitive = crypto.subtle;
  const random = size => crypto.getRandomValues(new Uint8Array(size));
  const vault = structuredClone(descriptor);
  const sealKey = await protocol.prototypeSealer(vault, mount);
  const version = vault.suite === 'X25519-v3' ? 3 : batchVersion;
  return async (input, algorithm = 'AES-KW') => {
    check(Array.isArray(input) && input.length > 0 && input.length <= 256 &&
      Object.hasOwn(widths, algorithm) && (version !== 3 || algorithm === 'AES-KW'));
    const entries = structuredClone(input);
    const store = entries[0].routing.store;
    check(entries.every(item => item.routing.store === store));
    const batch = { version, id: hex(random(16)), store, algorithm };
    const sealStart = performance.now();
    const seed = random(32);
    let key;
    try {
      // This handle can wrap keys but cannot unwrap, decrypt, or be exported.
      [batch.wrappedKey, key] = await Promise.all([
        sealKey(batchLabel(vault, batch), seed),
        primitive.importKey('raw', seed, algorithm, false, ['wrapKey']),
      ]).then(([wrapped, handle]) => [new Uint8Array(wrapped), handle]);
    } finally {
      seed.fill(0);
    }
    const sealMs = performance.now() - sealStart;
    validateHeader(batch, version);
    try {
      const rows = [];
      // Bound simultaneous plaintext/crypto work even for large sealed groups.
      for (let offset = 0; offset < entries.length; offset += 16) {
        const group = await Promise.all(entries.slice(offset, offset + 16).map(async ({ routing, payload }, index) => {
          const ordinal = offset + index;
          const metadata = { ...routing, size: 0 };
          validatePayload(metadata, payload);
          const plain = encode(payload);
          try {
            metadata.size = rowBytes(batch, ordinal, metadata, plain.length);
            validateRouting(metadata, 0);
            const additionalData = recordAAD(vault, batch, ordinal, metadata);
            const iv = random(12);
            const recordKey = await primitive.generateKey(symmetric, true, ['encrypt']);
            const [ciphertext, wrapped] = await Promise.all([
              primitive.encrypt(gcm(iv, additionalData), recordKey, plain),
              primitive.wrapKey('raw', recordKey, key,
                algorithm === 'AES-KW' ? algorithm : gcm(wrapIV(ordinal), additionalData)),
            ]);
            return { ordinal, metadata, iv, wrapped: new Uint8Array(wrapped),
              ciphertext: new Uint8Array(ciphertext) };
          } finally {
            plain.fill(0);
          }
        }));
        rows.push(...group);
      }
      return { header: batch, bytes: headerBytes(batch), rows, sealMs };
    } finally {
      key = null;
    }
  };
}

export async function batchReader(descriptor, mount, password, isCurrent = () => true, {
  maxOpen = 1, profile, protocol = createActivityCrypto(),
} = {}) {
  check(Number.isInteger(maxOpen) && maxOpen > 0 && maxOpen <= 32);
  const vault = structuredClone(descriptor);
  const version = vault.suite === 'X25519-v3' ? 3 : batchVersion;
  const privateReader = await protocol.prototypeUnsealer(vault, mount, password, isCurrent);
  const handles = new Map();
  let active = true;

  async function measure(stage, work) {
    if (!profile) return work();
    const start = performance.now();
    try {
      return await work();
    } finally {
      profile(stage, performance.now() - start);
    }
  }

  function current(token) {
    check(active && isCurrent() && handles.has(token));
  }

  return {
    lock() {
      active = false;
      handles.clear();
      privateReader.lock();
    },
    async openBatch(header) {
      if (maxOpen === 1) handles.clear();
      check(active && isCurrent() && handles.size < maxOpen);
      validateHeader(header, version);
      const batch = structuredClone(header);
      const token = Symbol();
      handles.set(token, null);
      try {
        const key = await measure(version === 3 ? 'x25519UnwrapAndImport' : 'rsaUnwrapAndImport', () =>
          privateReader.open(batchLabel(vault, batch), batch.wrappedKey, batch.algorithm));
        current(token);
        handles.set(token, key);
      } catch (error) {
        handles.delete(token);
        throw error;
      }
      return {
        close() { handles.delete(token); },
        async open(row) {
          current(token);
          check(exact(row, ['ordinal', 'metadata', 'iv', 'wrapped', 'ciphertext']) &&
            row.ciphertext instanceof Uint8Array && row.ciphertext.length <= 25600);
          const { ordinal, metadata, iv, wrapped, ciphertext } = structuredClone(row);
          validateRouting(metadata, 0);
          check(Number.isInteger(ordinal) && ordinal >= 0 && ordinal < 256 &&
            metadata.store === batch.store && matches(iv, 12) && matches(wrapped, widths[batch.algorithm]) &&
            ciphertext instanceof Uint8Array && ciphertext.length > 16 &&
            metadata.size === rowBytes(batch, ordinal, metadata, ciphertext.length - 16));
          const additionalData = recordAAD(vault, batch, ordinal, metadata);
          const wrapping = batch.algorithm === 'AES-KW' ? batch.algorithm : gcm(wrapIV(ordinal), additionalData);
          const recordKey = await measure('symmetricUnwrapAndImport', () => subtle().unwrapKey(
            'raw', wrapped, handles.get(token), wrapping, symmetric, false, ['decrypt']));
          current(token);
          check(recordKey.algorithm.length === 256);
          const plain = new Uint8Array(await measure('payloadAuthentication', () =>
            subtle().decrypt(gcm(iv, additionalData), recordKey, ciphertext)));
          try {
            current(token);
            const start = profile && performance.now();
            const payload = JSON.parse(decoder.decode(plain));
            validatePayload(metadata, payload);
            if (profile) profile('decodeAndValidate', performance.now() - start);
            return payload;
          } finally {
            plain.fill(0);
          }
        },
      };
    },
  };
}
