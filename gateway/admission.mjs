import { digest, exact, handleToken, identifier } from './contracts.mjs';

const searchMs = 30000;
const denied = Object.freeze({ reason: 'denied' });
const unavailable = Object.freeze({ reason: 'unavailable' });
const suspended = Object.freeze({ reason: 'suspended' });
const limited = Object.freeze({ reason: 'rate-limited' });
const limitKeys = ['windowMs', 'clientStarts', 'globalStarts', 'clientOpen', 'globalOpen',
  'maxRows', 'cleanupBatch', 'replayMs', 'validationMs'];

function scheduleTimeout(callback, ms) {
  const timer = setTimeout(callback, ms);
  return () => clearTimeout(timer);
}

// Production sources must supply a fresh cryptographically secure 256-bit draw per call.
// Domain and ingress also prevent an accidental repeated draw recreating a deleted start.
async function opaque(randomBytes, purpose, time) {
  const bytes = randomBytes(purpose);
  if (!(bytes instanceof Uint8Array) || bytes.length !== 32 || !bytes.some(n => n !== 0))
    throw new Error('entropy');
  const hex = await digest(JSON.stringify([purpose, time, ...bytes]));
  const binary = hex.match(/../g).map(pair => String.fromCharCode(parseInt(pair, 16))).join('');
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').slice(0, 43);
}

function validClient(context) {
  return handleToken(context?.clientId) && identifier(context.environment);
}

function checkRows(tx, limits) {
  let count = 0;
  for (const [key, row] of tx.entries()) {
    if (key === 'control') continue;
    if (++count > limits.maxRows || !Number.isSafeInteger(row.expires) || row.expires < 0)
      throw new Error('accounting');
    if (row.kind === 'start' && /^start:[a-f0-9]{64}$/.test(key) &&
        /^client:[a-f0-9]{64}$/.test(row.client) && /^environment:[a-f0-9]{64}$/.test(row.environmentKey) &&
        Number.isSafeInteger(row.generation) && typeof row.spent === 'boolean' &&
        Number.isSafeInteger(row.deadline) && Number.isSafeInteger(row.windowEnd) &&
        row.expires === Math.max(row.deadline, row.windowEnd)) continue;
    if (row.kind === 'claim' && /^challenge:[a-f0-9]{64}$/.test(key) &&
        handleToken(row.owner) && /^start:[a-f0-9]{64}$/.test(row.startKey) &&
        ['pending', 'failed', 'uncertain', 'validated'].includes(row.state)) continue;
    throw new Error('accounting');
  }
}

function capacity(tx, limits, time, client) {
  let retained = 0, open = 0, localOpen = 0, recent = 0, localRecent = 0;
  for (const [key, row] of tx.entries()) {
    if (key === 'control') continue;
    retained++;
    if (row.kind === 'claim') continue;
    if (row.windowEnd > time) {
      recent++;
      if (client === row.client) localRecent++;
    }
    if (!row.spent && row.deadline > time) {
      open++;
      if (client === row.client) localOpen++;
    }
  }
  // Expired rows still occupy physical capacity. Reserve a claim slot per open start.
  return retained + open + 2 <= limits.maxRows && open < limits.globalOpen &&
    localOpen < limits.clientOpen && recent < limits.globalStarts && localRecent < limits.clientStarts;
}

// A bounded synthetic validation takes place strictly between claim and disposition commits.
async function validation(validate, schedule, input, remaining) {
  if (remaining <= 0) return 'uncertain';
  const controller = new AbortController();
  let cancel;
  try {
    const timeout = Promise.withResolvers();
    cancel = schedule(() => {
      timeout.resolve(null);
      controller.abort();
    }, remaining);
    if (typeof cancel !== 'function' || controller.signal.aborted) return 'uncertain';
    const reply = await Promise.race([timeout.promise, validate({ ...input, signal: controller.signal })]);
    if (!reply || Object.getPrototypeOf(reply) !== Object.prototype || Reflect.ownKeys(reply).length !== 1)
      return 'uncertain';
    const field = Object.getOwnPropertyDescriptor(reply, 'valid');
    if (!field?.enumerable || typeof field.value !== 'boolean') return 'uncertain';
    return field.value ? 'validated' : 'failed';
  } catch {
    return 'uncertain';
  } finally {
    cancel?.();
  }
}

export function createAdmission({ store, limits: input, now, protect, validate,
  randomBytes = () => crypto.getRandomValues(new Uint8Array(32)), schedule = scheduleTimeout }) {
  if (!exact(input, limitKeys) || !limitKeys.every(k => Number.isSafeInteger(input[k]) && input[k] > 0) ||
      input.replayMs < searchMs || ![store?.transact, now, protect, validate, randomBytes, schedule]
        .every(port => typeof port === 'function')) throw new Error('invalid-admission-configuration');
  const limits = Object.freeze({ ...input });
  const maxTime = Number.MAX_SAFE_INTEGER - Math.max(limits.replayMs, limits.windowMs, limits.validationMs);

  // Remember observations even while storage is unavailable or key derivation is pending.
  let latest = 0;
  function readTime() {
    try {
      const time = now();
      if (Number.isSafeInteger(time) && time >= latest && time <= maxTime) {
        latest = time;
        return time;
      }
    } catch { /* Treat unavailable clocks as untrusted. */ }
    return null;
  }

  async function key(purpose, value) {
    const fingerprint = await protect(purpose, value);
    if (typeof fingerprint !== 'string' || !/^[0-9a-f]{64}$/.test(fingerprint)) throw new Error('protection');
    return purpose + ':' + fingerprint;
  }

  async function commit(change) {
    try {
      const result = await store.transact(change);
      return result?.status === 'committed' ? result.value : unavailable;
    } catch {
      return unavailable;
    }
  }

  function timed(change, ingress = 0) {
    return commit(tx => {
      const control = tx.get('control') ?? { time: 0, generation: 0, suspended: false };
      if (!Number.isSafeInteger(control.time) || control.time < 0 ||
          !Number.isSafeInteger(control.generation) || typeof control.suspended !== 'boolean')
        throw new Error('control');
      const time = readTime();
      if (time === null || ingress === null || time < control.time || time < ingress) {
        // Quarantine previously open starts. Neither cleanup nor recovery resets the watermark.
        tx.set('control', { ...control, time: Math.max(control.time, latest), generation: control.generation + 1 });
        return unavailable;
      }
      checkRows(tx, limits);
      tx.set('control', { ...control, time });
      return change(tx, time, control);
    });
  }

  async function issueStart(context) {
    if (!validClient(context)) return denied;
    const ingress = readTime();
    if (ingress === null) return timed(() => unavailable, ingress);
    const { clientId, environment } = context;
    try {
      const start = await opaque(randomBytes, 'start', ingress);
      const id = await key('start', start);
      const client = await key('client', clientId);
      const environmentKey = await key('environment', environment);
      const deadline = ingress + searchMs;
      return timed((tx, time, control) => {
        if (control.suspended) return suspended;
        if (time >= deadline) return denied;
        if (tx.has(id)) return unavailable;
        if (!capacity(tx, limits, time, client)) return limited;
        const windowEnd = time + limits.windowMs;
        tx.set(id, { kind: 'start', client, environmentKey, generation: control.generation,
          deadline, windowEnd, expires: Math.max(deadline, windowEnd), spent: false });
        return { start };
      }, ingress);
    } catch {
      return unavailable;
    }
  }

  async function checkChallenge(context) {
    if (!validClient(context) || !handleToken(context.start)) return denied;
    const { challenge, start, clientId, environment } = context;
    if (typeof challenge !== 'string' || !/^[!-~]{1,2048}$/.test(challenge)) return denied;
    const ingress = readTime();
    if (ingress === null) return timed(() => unavailable, ingress);
    try {
      const id = await key('start', start);
      const client = await key('client', clientId);
      const environmentKey = await key('environment', environment);
      // The replay key intentionally spans all environments sharing this store.
      const replay = await key('challenge', challenge);
      const owner = await opaque(randomBytes, 'claim', ingress);
      const claim = await timed((tx, time, control) => {
        if (control.suspended) return suspended;
        const row = tx.get(id);
        if (!row || row.kind !== 'start' || row.spent || row.deadline <= time ||
            row.client !== client || row.environmentKey !== environmentKey ||
            row.generation !== control.generation || tx.get(replay)?.expires > time) return denied;
        tx.set(id, { ...row, spent: true });
        tx.set(replay, { kind: 'claim', owner, startKey: id, state: 'pending', expires: time + limits.replayMs });
        return { deadline: row.deadline, until: Math.min(row.deadline, time + limits.validationMs),
          generation: control.generation, time };
      }, ingress);
      if (claim.reason) return claim;
      const time = readTime();
      const outcome = time === null || time < claim.time ? 'uncertain' :
        await validation(validate, schedule, { challenge, environment, deadline: claim.until }, claim.until - time);
      return timed((tx, end, control) => {
        const row = tx.get(replay);
        if (!row || row.state !== 'pending' || row.owner !== owner || row.startKey !== id ||
            row.expires <= end) return unavailable;
        const current = control.generation === claim.generation && !control.suspended && end < claim.until;
        tx.set(replay, { ...row, state: current ? outcome : 'uncertain' });
        if (!current || outcome === 'uncertain') return unavailable;
        if (outcome === 'failed') return denied;
        // No grant, redemption or dealer authority is created in #087B-3C-1.
        return { validated: true, deadline: claim.deadline };
      }, time);
    } catch {
      return unavailable;
    }
  }

  return {
    issueStart, checkChallenge,
    inspect: () => timed((_tx, _time, control) => ({ suspended: control.suspended })),
    suspend(value) {
      if (typeof value !== 'boolean') return Promise.resolve(denied);
      return commit(tx => {
        const control = tx.get('control') ?? { time: 0, generation: 0 };
        tx.set('control', { ...control, suspended: value, generation: control.generation + Number(value) });
        return { suspended: value };
      });
    },
    cleanup: () => timed((tx, time) => {
      let removed = 0;
      for (const [key, row] of tx.entries()) {
        if (key !== 'control' && row.expires <= time) {
          tx.delete(key);
          if (++removed === limits.cleanupBatch) break;
        }
      }
      return { removed };
    }),
  };
}
