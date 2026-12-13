const native = crypto.subtle;
const encoder = new TextEncoder();
const curve = { name: 'X25519' };
const symmetric = { name: 'AES-GCM', length: 256 };
const random = size => crypto.getRandomValues(new Uint8Array(size));
const bytes = (value, length) => value instanceof Uint8Array && value.length === length;
const hex = value => Array.from(new Uint8Array(value), b => b.toString(16).padStart(2, '0')).join('');

function requireValid(valid) {
  if (!valid) throw Error('Invalid X25519 descriptor or key.');
}

function context(d) {
  return encoder.encode(JSON.stringify(['cf-hpke-recipient-v4', d.namespace, d.generation,
    d.revision, d.fingerprint, d.iterations]));
}

async function passwordKey(password, salt) {
  requireValid(typeof password === 'string' && password.length > 0 && password.length <= 1024);
  const raw = encoder.encode(password);
  try {
    const material = await native.importKey('raw', raw, 'PBKDF2', false, ['deriveKey']);
    return await native.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
      material, symmetric, false, ['encrypt', 'decrypt']);
  } finally {
    raw.fill(0);
  }
}

async function checkedPublic(d, namespace, suite) {
  requireValid(d?.suite === suite && Object.keys(d).length === 10 && d.namespace === namespace &&
    /^\/[a-zA-Z0-9/_-]{0,126}$/.test(namespace) && Number.isSafeInteger(d.generation) &&
    d.generation > 0 && Number.isSafeInteger(d.revision) && d.revision > 0 &&
    d.iterations === 600000 && bytes(d.point, 32) && bytes(d.salt, 16) && bytes(d.iv, 12) &&
    d.wrapped instanceof Uint8Array && d.wrapped.length >= 48 && d.wrapped.length <= 128);
  requireValid(hex(await native.digest('SHA-256', d.point)) === d.fingerprint);
  return native.importKey('raw', d.point, curve, false, []);
}

async function wrapPrivate(d, raw, password) {
  const salt = random(16);
  const iv = random(12);
  const wrapped = await native.encrypt({ name: 'AES-GCM', iv, additionalData: context(d) },
    await passwordKey(password, salt), raw);
  return { ...d, salt, iv, wrapped: new Uint8Array(wrapped) };
}

async function withPrivate(d, namespace, password, callback, suite) {
  const publicKey = await checkedPublic(d, namespace, suite);
  const raw = new Uint8Array(await native.decrypt({ name: 'AES-GCM', iv: d.iv, additionalData: context(d) },
    await passwordKey(password, d.salt), d.wrapped));
  try {
    const privateKey = await native.importKey('pkcs8', raw, curve, false, ['deriveBits']);
    const challenge = await native.generateKey(curve, false, ['deriveBits']);
    const left = new Uint8Array(await native.deriveBits({ ...curve, public: challenge.publicKey },
      privateKey, 256));
    let right;
    try {
      right = new Uint8Array(await native.deriveBits({ ...curve, public: publicKey },
        challenge.privateKey, 256));
      requireValid(hex(left) === hex(right));
    } finally {
      left.fill(0);
      right?.fill(0);
    }
    return await callback(privateKey, raw);
  } finally {
    raw.fill(0);
  }
}

export function recipientVault(suite) {
  requireValid(suite === 'HPKE-v4');
  return {
    publicKey: (d, namespace) => checkedPublic(d, namespace, suite),
    privateKey: (d, namespace, password) => withPrivate(d, namespace, password, key => key, suite),
    async setup(password, { namespace, generation }) {
      requireValid(/^\/[a-zA-Z0-9/_-]{0,126}$/.test(namespace) && Number.isSafeInteger(generation) && generation > 0);
      const pair = await native.generateKey(curve, true, ['deriveBits']);
      const raw = new Uint8Array(await native.exportKey('pkcs8', pair.privateKey));
      try {
        const point = new Uint8Array(await native.exportKey('raw', pair.publicKey));
        const fingerprint = hex(await native.digest('SHA-256', point));
        return await wrapPrivate({ suite, namespace, generation, revision: 1,
          iterations: 600000, fingerprint, point }, raw, password);
      } finally {
        raw.fill(0);
      }
    },
    async rewrap(descriptor, namespace, password, nextPassword, isCurrent = () => true) {
      const d = structuredClone(descriptor);
      requireValid(Number.isSafeInteger(d.revision + 1) && isCurrent());
      return withPrivate(d, namespace, password, async (_key, raw) => {
        requireValid(isCurrent());
        const result = await wrapPrivate({ ...d, revision: d.revision + 1 }, raw, nextPassword);
        requireValid(isCurrent());
        return result;
      }, suite);
    },
  };
}
