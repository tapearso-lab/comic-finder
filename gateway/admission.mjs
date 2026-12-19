import { grantPlan, grantSlots, prepareGrant, publish, redeem, validGrantRow } from './grants.mjs';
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

function checkRows(tx, limits, maxGrants, time) {
  let count = 0;
  for (const [key, row] of tx.entries()) {
    if (key === 'control') continue;
    if (!Number.isSafeInteger(row.expires) || row.expires < 0) throw new Error('accounting');
    if (row.kind === 'grant' && validGrantRow(key, row)) {
      const start = tx.get(row.startKey);
      if (row.expires > time && (!start?.spent || start.kind !== 'start' ||
          start.deadline !== row.expires || start.generation !== row.generation ||
          start.client !== row.client || start.environmentKey !== row.environmentKey))
        throw new Error('grant-context');
      continue;
    }
    if (++count > limits.maxRows)
      throw new Error('accounting');
    if (row.kind === 'start' && /^start:[a-f0-9]{64}$/.test(key) &&
        /^client:[a-f0-9]{64}$/.test(row.client) && /^environment:[a-f0-9]{64}$/.test(row.environmentKey) &&
        Number.isSafeInteger(row.generation) && typeof row.spent === 'boolean' &&
        Number.isSafeInteger(row.deadline) && Number.isSafeInteger(row.windowEnd) &&
        row.expires === Math.max(row.deadline, row.windowEnd)) continue;
    if (row.kind === 'claim' && /^challenge:[a-f0-9]{64}$/.test(key) &&
        Number.isSafeInteger(row.reserveUntil) && row.reserveUntil >= 0 && row.reserveUntil <= row.expires &&
        handleToken(row.owner) && /^start:[a-f0-9]{64}$/.test(row.startKey) &&
        ['pending', 'failed', 'uncertain', 'validated'].includes(row.state)) continue;
    throw new Error('accounting');
  }
  if (grantSlots(tx, time) > maxGrants) throw new Error('grant-capacity');
}

function sweep(tx, time, batch) {
  let removed = 0;
  for (const [key, row] of tx.entries()) {
    if (key !== 'control' && row.expires <= time) {
      tx.delete(key);
      if (++removed === batch) break;
    }
  }
  return { removed };
}

function capacity(tx, limits, time, client) {
  let retained = 0, open = 0, localOpen = 0, recent = 0, localRecent = 0;
  for (const [key, row] of tx.entries()) {
    if (key === 'control' || row.kind === 'grant') continue;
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

export function createAdmission({ store, limits: input, now, protect, validate, maxGrants,
  randomBytes = () => crypto.getRandomValues(new Uint8Array(32)), schedule = scheduleTimeout }) {
  if (maxGrants !== undefined && (!Number.isSafeInteger(maxGrants) || maxGrants < 1))
    throw new Error('invalid-grant-capacity');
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
      // Keep publication material local. Only an acknowledgement crosses the store interface.
      let decision;
      const result = await store.transact(tx => {
        if (decision !== undefined) throw new Error('repeated-transaction');
        decision = change(tx);
        return true;
      });
      return exact(result, ['status', 'value']) && result.status === 'committed' &&
        result.value === true && decision !== undefined ? decision : unavailable;
    } catch {
      return unavailable;
    }
  }

  function timed(change, ingress = 0) {
    return commit(tx => {
      if (!tx.has('control') && !tx.entries().next().done) throw new Error('missing-control');
      const control = tx.has('control') ? tx.get('control') : { time: 0, generation: 0, suspended: false };
      if (!Number.isSafeInteger(control.time) || control.time < 0 ||
          !Number.isSafeInteger(control.generation) || typeof control.suspended !== 'boolean')
        throw new Error('control');
      const time = readTime();
      if (time === null || ingress === null || time < control.time || time < ingress) {
        // Quarantine previously open starts. Neither cleanup nor recovery resets the watermark.
        tx.set('control', { ...control, time: Math.max(control.time, latest), generation: control.generation + 1 });
        return unavailable;
      }
      checkRows(tx, limits, maxGrants ?? 0, time);
      tx.set('control', { ...control, time });
      return change(tx, time, control);
    });
  }

  async function issueStart(context, received) {
    if (!validClient(context)) return denied;
    const observed = readTime();
    const ingress = received === undefined ? observed : received;
    if (observed === null || !Number.isSafeInteger(ingress) || ingress < 0 || ingress > observed)
      return timed(() => unavailable, null);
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
        if (maxGrants) sweep(tx, time, limits.cleanupBatch);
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

  async function processChallenge(context, plan) {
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
        if (plan) {
          if (!plan.current()) return unavailable;
          sweep(tx, time, limits.cleanupBatch);
          if (grantSlots(tx, time) >= maxGrants) return limited;
        }
        tx.set(id, { ...row, spent: true });
        tx.set(replay, { kind: 'claim', owner, startKey: id, state: 'pending',
          reserveUntil: plan ? row.deadline : 0, expires: time + limits.replayMs });
        return { deadline: row.deadline, until: Math.min(row.deadline, time + limits.validationMs),
          generation: control.generation, time };
      }, ingress);
      if (claim.reason) return claim;
      if (!exact(claim, ['deadline', 'until', 'generation', 'time']) ||
          !Object.values(claim).every(Number.isSafeInteger) || claim.until > claim.deadline ||
          claim.deadline <= claim.time || claim.deadline > claim.time + searchMs) return unavailable;
      const time = readTime();
      const outcome = time === null || time < claim.time ? 'uncertain' :
        await validation(validate, schedule, { challenge, environment, deadline: claim.until }, claim.until - time);
      // A preparatory failure leaves a spent pending claim, never an exchangeable marker.
      const prepared = plan && outcome === 'validated' ?
        await prepareGrant(plan, key, purpose => opaque(randomBytes, purpose, ingress)) : undefined;
      return await timed((tx, end, control) => {
        const row = tx.get(replay);
        if (!row || row.state !== 'pending' || row.owner !== owner || row.startKey !== id ||
            row.expires <= end) return unavailable;
        const current = control.generation === claim.generation && !control.suspended &&
          end < claim.until && (!plan || plan.current());
        tx.set(replay, { ...row, state: current ? outcome : 'uncertain' });
        if (!current || outcome === 'uncertain') return unavailable;
        if (outcome === 'failed') return denied;
        if (!plan) return { validated: true, deadline: claim.deadline };
        const startRow = tx.get(id);
        if (!startRow?.spent || startRow.deadline !== claim.deadline || row.reserveUntil !== claim.deadline ||
            startRow.client !== client || startRow.environmentKey !== environmentKey ||
            startRow.generation !== control.generation) throw new Error('lost-start');
        return publish(tx, prepared, { startKey: id, client, environmentKey, generation: control.generation,
          expires: claim.deadline }, claim.deadline - end);
      }, time);
    } catch {
      return unavailable;
    }
  }

  const inspect = () => timed((_tx, _time, control) => ({ suspended: control.suspended }));

  // Bind trusted ingress context outside request JSON. The standalone marker is never accepted.
  function authorityFor(context) {
    if (!maxGrants || !validClient(context)) throw new Error('invalid-authority-context');
    const trusted = Object.freeze({ clientId: context.clientId, environment: context.environment });
    function check(input, recheck) {
      const ingress = readTime();
      if (ingress === null) return timed(() => unavailable, null);
      return redeem(input, trusted, key, change => timed(change, ingress), recheck);
    }
    return Object.freeze({
      async available({ path, redemption, ingress }) {
        if (path !== '/v1/capabilities')
          return redemption ? check(redemption, true) : inspect();
        const result = await issueStart(trusted, ingress);
        if (result.reason === 'suspended') return { suspended: true };
        if (result.reason) return result;
        return exact(result, ['start']) && handleToken(result.start) ?
          { suspended: false, start: result.start } : unavailable;
      },
      async issue(input) {
        const plan = input && grantPlan(input);
        if (!plan) return denied;
        if (!plan.entries.length) return { grant: null, remainingMs: 0 };
        const current = input.current ?? (() => true);
        if (typeof current !== 'function') return denied;
        return processChallenge({ ...trusted, start: input.start, challenge: input.challenge },
          { ...plan, current: () => current() === true });
      },
      consume: input => check(input, false),
    });
  }

  return {
    issueStart, checkChallenge: context => processChallenge(context), authorityFor, inspect,
    advancePolicy: () => timed((tx, time, control) => {
      const generation = control.generation + 1;
      tx.set('control', { ...control, time, generation });
      return { generation };
    }),
    suspend(value) {
      if (typeof value !== 'boolean') return Promise.resolve(denied);
      return commit(tx => {
        const control = tx.get('control') ?? { time: 0, generation: 0 };
        tx.set('control', { ...control, suspended: value, generation: control.generation + Number(value) });
        return { suspended: value };
      });
    },
    cleanup: () => timed((tx, time) => sweep(tx, time, limits.cleanupBatch)),
  };
}
