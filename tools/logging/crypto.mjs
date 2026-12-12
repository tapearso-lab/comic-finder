// Standalone #081A protocol. Callers own policy, storage and cross-tab revisions.
const VERSION = 1;
const ITERATIONS = 600000;
const WRAPPED_BYTES = 384;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const label = encoder.encode('comic-finder/activity/record-key/v1');
const challengeLabel = encoder.encode('comic-finder/activity/key-check/v1');
const limits = { searchActivity: 25600, searchActions: 1024, diagnostics: 2048 };
const severities = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
const recordId = value => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
const namespace = value => typeof value === 'string' && /^\/[a-zA-Z0-9/_-]{0,126}$/.test(value);
const generation = value => Number.isSafeInteger(value) && value > 0;
const timestamp = value => typeof value === 'string' &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const bytes = (value, length) => value instanceof Uint8Array && value.length === length;
const encode = value => encoder.encode(JSON.stringify(value));
const own = (object, key) => Object.hasOwn(object, key);

function requireValid(valid) {
  if (!valid) throw new Error('Invalid activity cryptographic data.');
}

function exact(object, fields) {
  return object && Object.getPrototypeOf(object) === Object.prototype &&
    Object.keys(object).length === fields.length && fields.every(field => own(object, field));
}

function hex(buffer) {
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
}

function descriptorAAD(d) {
  return encode(['activity-descriptor', d.version, d.namespace, d.generation, d.revision,
    d.fingerprint, d.iterations, hex(d.salt)]);
}

function recordAAD(d, m) {
  return encode(['activity-record', VERSION, d.namespace, d.generation, d.fingerprint,
    m.schemaVersion, m.store, m.id, m.parentId, m.timestamp, m.severity, m.size]);
}

export function validateRouting(m, minimumSize = WRAPPED_BYTES) {
  requireValid(exact(m, ['schemaVersion', 'store', 'id', 'parentId', 'timestamp', 'severity', 'size']) &&
    m.schemaVersion === VERSION && typeof m.store === 'string' && own(limits, m.store) &&
    recordId(m.id) && timestamp(m.timestamp) &&
    (m.store === 'searchActions' ? recordId(m.parentId) : m.parentId === null) &&
    (m.store === 'diagnostics' ? severities.includes(m.severity) : m.severity === null) &&
    Number.isSafeInteger(m.size) && m.size <= limits[m.store] && m.size > minimumSize);
}

function hasFields(record, required, optional = []) {
  return required.every(key => own(record, key)) &&
    Object.keys(record).every(key => required.includes(key) || optional.includes(key));
}

export function validatePayload(m, p) {
  const object = p && Object.getPrototypeOf(p) === Object.prototype;
  requireValid(object && p.schemaVersion === VERSION && p.id === m.id);
  switch (m.store) {
    case 'searchActivity':
      requireValid(hasFields(p, ['schemaVersion', 'id', 'submittedAt', 'state', 'criteria',
        'validationCodes', 'results'], ['generationMs', 'correlationId']) &&
        p.submittedAt === m.timestamp &&
        (!own(p, 'generationMs') || (Number.isFinite(p.generationMs) && p.generationMs >= 0)) &&
        (!own(p, 'correlationId') || recordId(p.correlationId)) &&
        ['submitted', 'validationRejected', 'planned', 'planningFailed'].includes(p.state) &&
        p.criteria && Object.getPrototypeOf(p.criteria) === Object.prototype &&
        Array.isArray(p.results) && p.results.every(result => result &&
          Object.getPrototypeOf(result) === Object.prototype) && Array.isArray(p.validationCodes) &&
        p.validationCodes.every(code => typeof code === 'string'));
      break;
    case 'searchActions':
      requireValid(exact(p, ['schemaVersion', 'id', 'timestamp', 'parentId', 'linkKey', 'type']) &&
        p.timestamp === m.timestamp && p.parentId === m.parentId &&
        recordId(p.linkKey) && ['openInvoked', 'copySucceeded', 'manualCopyOffered'].includes(p.type));
      break;
    case 'diagnostics':
      requireValid(hasFields(p, ['schemaVersion', 'id', 'occurredAt', 'severity', 'component',
        'code', 'release', 'facts'], ['dealerId', 'correlationId']) &&
        (!own(p, 'dealerId') || typeof p.dealerId === 'string') &&
        (!own(p, 'correlationId') || recordId(p.correlationId)) && p.occurredAt === m.timestamp && p.severity === m.severity &&
        typeof p.code === 'string' && /^[a-z][a-z0-9.-]{1,95}$/.test(p.code) &&
        typeof p.component === 'string' && typeof p.release === 'string' &&
        p.facts && Object.getPrototypeOf(p.facts) === Object.prototype);
      break;
  }
}

function validateDescriptor(d, expectedNamespace) {
  requireValid(exact(d, ['version', 'namespace', 'generation', 'revision', 'fingerprint',
    'iterations', 'salt', 'iv', 'publicSpki', 'wrappedPrivate']) &&
    d.version === VERSION && d.namespace === expectedNamespace && namespace(d.namespace) &&
    generation(d.generation) && generation(d.revision) &&
    typeof d.fingerprint === 'string' && /^[a-f0-9]{64}$/.test(d.fingerprint) &&
    d.iterations === ITERATIONS && bytes(d.salt, 16) && bytes(d.iv, 12) &&
    bytes(d.publicSpki, 422) && d.wrappedPrivate instanceof Uint8Array &&
    d.wrappedPrivate.length >= 1600 && d.wrappedPrivate.length <= 2048);
}

function gcm(iv, additionalData) {
  return { name: 'AES-GCM', iv, additionalData, tagLength: 128 };
}

// Conservative fixed row/index overhead plus exact IV, tag, wrap and encoded routing bytes.
function accountedSize(routing, plaintextLength) {
  return 128 + 12 + 16 + WRAPPED_BYTES + encode({ ...routing, size: 0 }).length + plaintextLength;
}

export function createActivityCrypto({ crypto = globalThis.crypto,
  secureContext = globalThis.isSecureContext } = {}) {
  if (secureContext === false || !crypto?.subtle || typeof crypto.getRandomValues !== 'function') {
    throw new Error('Secure Web Crypto unavailable.');
  }
  const subtle = crypto.subtle;
  const random = length => crypto.getRandomValues(new Uint8Array(length));
  const rsa = { name: 'RSA-OAEP', hash: 'SHA-256' };
  const validRsa = key => key.algorithm.name === rsa.name && key.algorithm.hash.name === rsa.hash &&
    key.algorithm.modulusLength === 3072 && hex(key.algorithm.publicExponent) === '010001';

  async function passwordKey(password, salt) {
    requireValid(typeof password === 'string' && password.length > 0 && password.length <= 1024);
    const encoded = encoder.encode(password);
    try {
      const material = await subtle.importKey('raw', encoded, 'PBKDF2', false, ['deriveKey']);
      return await subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
        material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    } finally {
      encoded.fill(0);
    }
  }

  async function publicKey(d, expectedNamespace) {
    validateDescriptor(d, expectedNamespace);
    requireValid(hex(await subtle.digest('SHA-256', d.publicSpki)) === d.fingerprint);
    const key = await subtle.importKey('spki', d.publicSpki, rsa, false, ['encrypt', 'wrapKey']);
    requireValid(validRsa(key));
    return key;
  }

  async function wrapPrivate(d, privateBytes, password) {
    const next = { ...d, salt: random(16), iv: random(12) };
    const key = await passwordKey(password, next.salt);
    next.wrappedPrivate = new Uint8Array(
      await subtle.encrypt(gcm(next.iv, descriptorAAD(next)), key, privateBytes));
    return next;
  }

  async function unwrapPrivate(d, password) {
    const key = await passwordKey(password, d.salt);
    return new Uint8Array(await subtle.decrypt(gcm(d.iv, descriptorAAD(d)), key, d.wrappedPrivate));
  }

  async function checkedPrivate(d, expectedNamespace, password, operation) {
    const publicPart = await publicKey(d, expectedNamespace);
    const privateBytes = await unwrapPrivate(d, password);
    try {
      const privatePart = await subtle.importKey('pkcs8', privateBytes, rsa, false,
        ['decrypt', 'unwrapKey']);
      requireValid(validRsa(privatePart));
      const challenge = random(32);
      const sealed = await subtle.encrypt({ name: 'RSA-OAEP', label: challengeLabel }, publicPart, challenge);
      requireValid(hex(await subtle.decrypt({ name: 'RSA-OAEP', label: challengeLabel }, privatePart, sealed)) ===
        hex(challenge));
      return await operation(privatePart, privateBytes);
    } finally {
      privateBytes.fill(0);
    }
  }

  function generatePair() {
    return subtle.generateKey({ ...rsa, modulusLength: 3072,
        publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt', 'wrapKey', 'unwrapKey']);
  }

  return {
    generatePair,
    async setup(password, { namespace: mount, generation: epoch }) {
      requireValid(namespace(mount) && generation(epoch));
      const keys = await generatePair();
      requireValid(validRsa(keys.publicKey) && validRsa(keys.privateKey));
      const publicSpki = new Uint8Array(await subtle.exportKey('spki', keys.publicKey));
      const privateBytes = new Uint8Array(await subtle.exportKey('pkcs8', keys.privateKey));
      try {
        const descriptor = await wrapPrivate({ version: VERSION, namespace: mount, generation: epoch,
          revision: 1, iterations: ITERATIONS, publicSpki,
          fingerprint: hex(await subtle.digest('SHA-256', publicSpki)) }, privateBytes, password);
        validateDescriptor(descriptor, mount);
        return descriptor;
      } finally {
        privateBytes.fill(0);
      }
    },
    async writer(descriptor, mount) {
      const d = structuredClone(descriptor);
      const key = await publicKey(d, mount);
      return async (routing, payload) => {
        const data = structuredClone(payload);
        const m = { ...routing, size: 0 };
        validatePayload(m, data);
        const plain = encode(data);
        try {
          m.size = accountedSize(m, plain.length);
          validateRouting(m);
          const iv = random(12);
          const recordKey = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true,
            ['encrypt']);
          const [ciphertext, wrappedKey] = await Promise.all([
            subtle.encrypt(gcm(iv, recordAAD(d, m)), recordKey, plain),
            subtle.wrapKey('raw', recordKey, key, { name: 'RSA-OAEP', label }),
          ]);
          return { version: VERSION, metadata: m, iv, ciphertext: new Uint8Array(ciphertext),
            wrappedKey: new Uint8Array(wrappedKey) };
        } finally {
          plain.fill(0);
        }
      };
    },
    async prototypeSealer(descriptor, mount) {
      const key = await publicKey(structuredClone(descriptor), mount);
      return (batchLabel, raw) => subtle.encrypt({ name: 'RSA-OAEP', label: batchLabel }, key, raw);
    },
    async prototypeUnsealer(descriptor, mount, password, isCurrent = () => true) {
      let key = await checkedPrivate(structuredClone(descriptor), mount, password, part => part);
      requireValid(isCurrent());
      return {
        lock() { key = null; },
        async open(batchLabel, wrapped, algorithm) {
          requireValid(key && isCurrent() && bytes(wrapped, WRAPPED_BYTES) &&
            ['AES-KW', 'AES-GCM'].includes(algorithm));
          const batchKey = await subtle.unwrapKey('raw', wrapped, key,
            { name: 'RSA-OAEP', label: batchLabel }, algorithm, false,
            ['unwrapKey']);
          requireValid(key && isCurrent() && batchKey.algorithm.length === 256);
          return batchKey;
        },
      };
    },
    async unlock(descriptor, mount, password, isCurrent = () => true) {
      const d = structuredClone(descriptor);
      let activeKey = await checkedPrivate(d, mount, password, privatePart => privatePart);
      requireValid(isCurrent());
      return {
        lock() { activeKey = null; },
        async open(envelope) {
          requireValid(activeKey && isCurrent());
          requireValid(exact(envelope, ['version', 'metadata', 'iv', 'ciphertext', 'wrappedKey']) &&
            envelope.version === VERSION && bytes(envelope.iv, 12) &&
            bytes(envelope.wrappedKey, WRAPPED_BYTES) && envelope.ciphertext instanceof Uint8Array &&
            envelope.ciphertext.length > 16 && envelope.ciphertext.length <= limits.searchActivity);
          const row = structuredClone(envelope);
          const m = row.metadata;
          validateRouting(m);
          requireValid(accountedSize(m, row.ciphertext.length - 16) === m.size);
          const recordKey = await subtle.unwrapKey('raw', row.wrappedKey, activeKey,
            { name: 'RSA-OAEP', label }, 'AES-GCM', false, ['decrypt']);
          requireValid(activeKey && isCurrent() && recordKey.algorithm.length === 256);
          const plain = new Uint8Array(await subtle.decrypt(gcm(row.iv, recordAAD(d, m)),
            recordKey, row.ciphertext));
          try {
            requireValid(activeKey && isCurrent());
            const data = JSON.parse(decoder.decode(plain));
            validatePayload(m, data);
            return data;
          } finally {
            plain.fill(0);
          }
        },
      };
    },
    async rewrap(descriptor, mount, oldPassword, newPassword, isCurrent = () => true) {
      const d = structuredClone(descriptor);
      requireValid(generation(d.revision + 1));
      return checkedPrivate(d, mount, oldPassword, async (_key, raw) => {
        const next = await wrapPrivate({ ...d, revision: d.revision + 1 }, raw, newPassword);
        requireValid(isCurrent());
        return next;
      });
    },
  };
}
