// Isolated RFC 9180 Base single-message profile. Web Crypto supplies all primitives.
import { recipientVault } from './fragmentation-x25519.mjs';
import { validatePayload, validateRouting } from './crypto.mjs';

const subtle = globalThis.crypto?.subtle;
const utf8 = new TextEncoder();
const decode = new TextDecoder('utf-8', { fatal: true });
const empty = new Uint8Array();
const zeros = new Uint8Array(32);
const version = utf8.encode('HPKE-v1');
const kemSuite = new Uint8Array([75, 69, 77, 0, 32]);
const hpkeSuite = new Uint8Array([72, 80, 75, 69, 0, 32, 0, 1, 0, 2]);
const mode = new Uint8Array([0]);
const curve = { name: 'X25519' };
const mac = { name: 'HMAC', hash: 'SHA-256' };
export const hpkeVault = recipientVault('HPKE-v4');

function check(ok) {
  if (!ok) throw Error('Invalid HPKE record or expired lease.');
}

function concat(...fields) {
  const result = new Uint8Array(fields.reduce((size, field) => size + field.length, 0));
  let offset = 0;
  for (const field of fields) {
    result.set(field, offset);
    offset += field.length;
  }
  return result;
}

async function hmacKey(raw) {
  return subtle.importKey('raw', raw.length ? raw : zeros, mac, false, ['sign']);
}

async function extract(key, suite, label, input) {
  return new Uint8Array(await subtle.sign('HMAC', key, concat(version, suite, utf8.encode(label), input)));
}

async function expand(key, suite, label, info, length) {
  // Every expansion in this profile fits within a single SHA-256 block.
  const block = new Uint8Array(await subtle.sign('HMAC', key,
    concat(new Uint8Array([0, length]), version, suite, utf8.encode(label), info, new Uint8Array([1]))));
  if (length === block.length) return block;
  const prefix = block.slice(0, length);
  block.fill(0);
  return prefix;
}

export async function hpkeContext(info) {
  if (!subtle || globalThis.isSecureContext === false) throw Error('Secure Web Crypto unavailable.');
  const zeroSalt = await hmacKey(empty);
  const [pskIdHash, infoHash] = await Promise.all([
    extract(zeroSalt, hpkeSuite, 'psk_id_hash', empty),
    extract(zeroSalt, hpkeSuite, 'info_hash', info),
  ]);
  const scheduleContext = concat(mode, pskIdHash, infoHash);

  async function material(privateKey, publicKey, enc, recipientPoint, usage, current) {
    const shared = new Uint8Array(await subtle.deriveBits({ ...curve, public: publicKey }, privateKey, 256));
    try {
      check(current() && shared.some(byte => byte !== 0));
      const eae = await extract(zeroSalt, kemSuite, 'eae_prk', shared);
      let kemSecret;
      let secret;
      try {
        kemSecret = await expand(await hmacKey(eae), kemSuite, 'shared_secret',
          concat(enc, recipientPoint), 32);
        secret = await extract(await hmacKey(kemSecret), hpkeSuite, 'secret', empty);
        const prk = await hmacKey(secret);
        const [raw, nonce] = await Promise.all([
          expand(prk, hpkeSuite, 'key', scheduleContext, 32),
          expand(prk, hpkeSuite, 'base_nonce', scheduleContext, 12),
        ]);
        try {
          check(current());
          return { key: await subtle.importKey('raw', raw, 'AES-GCM', false, [usage]), nonce };
        } finally {
          raw.fill(0);
        }
      } finally {
        eae.fill(0);
        kemSecret?.fill(0);
        secret?.fill(0);
      }
    } finally {
      shared.fill(0);
    }
  }

  return {
    async seal(publicKey, recipientPoint, aad, plain) {
      const pair = await subtle.generateKey(curve, false, ['deriveBits']);
      const enc = new Uint8Array(await subtle.exportKey('raw', pair.publicKey));
      const { key, nonce } = await material(pair.privateKey, publicKey, enc, recipientPoint, 'encrypt', () => true);
      const ciphertext = await subtle.encrypt({ name: 'AES-GCM', iv: nonce, additionalData: aad, tagLength: 128 },
        key, plain);
      return { enc, ciphertext: new Uint8Array(ciphertext) };
    },
    async open(privateKey, recipientPoint, aad, enc, ciphertext, current = () => true) {
      check(current() && enc instanceof Uint8Array && enc.length === 32);
      const ephemeral = await subtle.importKey('raw', enc, curve, false, []);
      check(current());
      const { key, nonce } = await material(privateKey, ephemeral, enc, recipientPoint, 'decrypt', current);
      check(current());
      const plain = new Uint8Array(await subtle.decrypt(
        { name: 'AES-GCM', iv: nonce, additionalData: aad, tagLength: 128 }, key, ciphertext));
      if (!current()) {
        plain.fill(0);
        check(false);
      }
      return plain;
    },
  };
}

const bytes = value => utf8.encode(JSON.stringify(value));
const recordContext = d => bytes(['Comic Finder', 'activity', 4, d.namespace, d.generation, d.fingerprint]);
const metadataBytes = m => bytes(['cf-hpke-record', 4, m.schemaVersion, m.store, m.id, m.parentId,
  m.timestamp, m.severity, m.size]);
const sizeOf = (m, plainSize) => 128 + 32 + 16 + metadataBytes({ ...m, size: 0 }).length + plainSize;

export async function hpkeWriter(descriptor, namespace) {
  const d = structuredClone(descriptor);
  const key = await hpkeVault.publicKey(d, namespace);
  const hpke = await hpkeContext(recordContext(d));
  return async ({ routing, payload }) => {
    const meta = { ...routing, size: 0 };
    validatePayload(meta, payload);
    const plain = bytes(payload);
    try {
      meta.size = sizeOf(meta, plain.length);
      validateRouting(meta, 0);
      const { enc, ciphertext } = await hpke.seal(key, d.point, metadataBytes(meta), plain);
      return { version: 4, metadata: meta, enc, ciphertext };
    } finally {
      plain.fill(0);
    }
  };
}

export async function hpkeReader(descriptor, namespace, password, lease = () => true) {
  const d = structuredClone(descriptor);
  let key = await hpkeVault.privateKey(d, namespace, password);
  const hpke = await hpkeContext(recordContext(d));
  const current = () => key !== null && lease();
  check(current());
  return {
    lock() { key = null; },
    async open(input) {
      check(current() && input && Object.getPrototypeOf(input) === Object.prototype &&
        Object.keys(input).length === 4 && ['version', 'metadata', 'enc', 'ciphertext']
          .every(field => Object.hasOwn(input, field)) &&
        input.version === 4 && input.ciphertext instanceof Uint8Array &&
        input.ciphertext.length > 16 && input.ciphertext.length <= 25600);
      const { metadata, enc, ciphertext } = structuredClone(input);
      validateRouting(metadata, 0);
      check(metadata.size === sizeOf(metadata, ciphertext.length - 16));
      const plain = await hpke.open(key, d.point, metadataBytes(metadata), enc, ciphertext, current);
      try {
        check(current());
        const payload = JSON.parse(decode.decode(plain));
        validatePayload(metadata, payload);
        return payload;
      } finally {
        plain.fill(0);
      }
    },
  };
}
