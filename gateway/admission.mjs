import { grantPlan, grantSlots, prepareGrant, publish, redeem, validGrantRow } from './grants.mjs';
import { digest, exact, handleToken, identifier } from './contracts.mjs';

import { charge, covered, headroom, held, initialize, precharge, reserve, resetResources, resourceStatus,
  sweepQuotas, validateQuotas } from './quotas.mjs';
import { configuration, dealers, safeguards, validBounds, verificationMs } from './configuration.mjs';
import { identities, validSession } from './sessions.mjs';

const { searchMs } = safeguards;
const clockDomains = new WeakMap();
const denied = Object.freeze({ reason: 'denied' });
const unavailable = Object.freeze({ reason: 'unavailable' });
const suspended = Object.freeze({ reason: 'suspended' });
const limited = Object.freeze({ reason: 'rate-limited' });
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

function controlFor(tx, { http, policy }) {
  if (!tx.has('control')) {
    if (http || !tx.entries().next().done) throw new Error('missing-control');
    return { time: 0, generation: 0, suspended: false, policy };
  }
  const control = tx.get('control');
  if (!exact(control, ['time', 'generation', 'suspended', 'policy']) || control.policy !== policy ||
      !Number.isSafeInteger(control.time) || control.time < 0 || !Number.isSafeInteger(control.generation) ||
      control.generation < 0 || control.generation >= Number.MAX_SAFE_INTEGER ||
      typeof control.suspended !== 'boolean') throw new Error('control');
  for (const [, row] of tx.entries()) {
    if (row?.generation > control.generation) throw new Error('future-generation');
  }
  return control;
}

export function validateAuthorization(tx, settings) {
  const control = controlFor(tx, settings);
  checkRows(tx, settings, control.time);
  return control;
}

function checkRows(tx, { limits, maxGrants = 0, maxSessions, sessionMs }, time) {
  const watermark = tx.get('control')?.time ?? 0;
  const recorded = n => Number.isSafeInteger(n) && n >= 0 && n <= watermark;
  const claims = new Map();
  for (const row of tx.values()) {
    if (row.kind !== 'claim') continue;
    if (claims.has(row.startKey)) throw new Error('duplicate-claim');
    claims.set(row.startKey, row);
  }
  let count = 0, sessions = 0;
  for (const [key, row] of tx.entries()) {
    if (key === 'control') continue;
    if (!Number.isSafeInteger(row.expires) || row.expires < 0) throw new Error('accounting');
    if (row.kind === 'session') {
      if (++sessions > maxSessions || !validSession(key, row, sessionMs, watermark)) throw new Error('session');
      continue;
    }
    if (row.kind === 'grant' && validGrantRow(key, row)) {
      const start = tx.get(row.startKey);
      const claim = claims.get(row.startKey);
      if (claim && (!claim.reserved || claim.state !== 'validated' || claim.ingress !== row.ingress ||
          claim.claimed !== row.claimed || row.issued >= claim.validationEnd)) throw new Error('claim-time');
      if (row.claimed === null) {
        if (!maxSessions) throw new Error('trust-disabled');
      } else if (!recorded(row.claimed) || row.claimed < row.ingress || row.claimed > row.issued ||
          row.issued >= row.claimed + limits.validationMs ||
          (!claim && watermark < row.claimed + limits.replayMs)) throw new Error('grant-claim');
      if (!recorded(row.ingress) || !recorded(row.issued) || row.issued < row.ingress ||
          row.expires !== row.ingress + searchMs || row.issued >= row.expires ||
          (!start && row.expires > watermark)) throw new Error('grant-time');
      if (start && (!start.spent || start.kind !== 'start' ||
          start.deadline !== row.expires || start.generation !== row.generation ||
          start.client !== row.client || start.environmentKey !== row.environmentKey ||
          start.ingress !== row.ingress || start.admitted > row.issued))
        throw new Error('grant-context');
      continue;
    }
    if (++count > limits.maxRows)
      throw new Error('accounting');
    if (row.kind === 'start' && exact(row, ['kind', 'client', 'environmentKey', 'generation',
        'ingress', 'admitted', 'deadline', 'windowEnd', 'expires', 'spent']) && /^start:[a-f0-9]{64}$/.test(key) &&
        /^client:[a-f0-9]{64}$/.test(row.client) && /^environment:[a-f0-9]{64}$/.test(row.environmentKey) &&
        Number.isSafeInteger(row.generation) && typeof row.spent === 'boolean' &&
        recorded(row.ingress) && recorded(row.admitted) && row.ingress <= row.admitted &&
        row.admitted < row.deadline && row.deadline === row.ingress + searchMs &&
        row.windowEnd === row.admitted + limits.windowMs && row.generation >= 0 &&
        row.expires === Math.max(row.deadline, row.windowEnd)) continue;
    const origin = tx.get(row.startKey);
    if (row.kind === 'claim' && exact(row, ['kind', 'owner', 'startKey', 'state', 'reserveUntil',
        'claimed', 'validationEnd', 'ingress', 'reserved', 'expires']) && /^challenge:[a-f0-9]{64}$/.test(key) &&
        recorded(row.claimed) && recorded(row.ingress) && row.ingress <= row.claimed &&
        row.validationEnd === row.claimed + limits.validationMs &&
        row.claimed < row.ingress + searchMs && row.expires === row.claimed + limits.replayMs &&
        typeof row.reserved === 'boolean' && (!row.reserved || maxGrants) &&
        row.reserveUntil === (row.reserved ? row.ingress + searchMs : 0) &&
        (origin ? origin.kind === 'start' && origin.spent && origin.ingress === row.ingress &&
          origin.admitted <= row.claimed : row.ingress + searchMs <= watermark) &&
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
    if (key === 'control' || row.kind === 'grant' || row.kind === 'session') continue;
    retained++;
    if (row.kind === 'claim') continue;
    if (row.windowEnd > time) {
      recent++;
      if (client.matches(row.client)) localRecent++;
    }
    if (!row.spent && row.deadline > time) {
      open++;
      if (client.matches(row.client)) localOpen++;
    }
  }
  // Expired rows still occupy physical capacity. Reserve a claim slot per open start.
  return retained + open + 2 <= limits.maxRows && open < limits.globalOpen &&
    localOpen < limits.clientOpen && recent < limits.globalStarts && localRecent < limits.clientStarts;
}

// A bounded validation takes place strictly between claim and disposition commits.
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

export function createAdmission({ store, limits: input, now, protect, validate, maxGrants: grants, profile,
  monitoringOnly = false, randomBytes = () => crypto.getRandomValues(new Uint8Array(32)), schedule = scheduleTimeout }) {
  const settings = configuration(profile, input, grants);
  const { http, limits, maxGrants, environments, maxSessions, sessionMs, policy } = settings;
  const allowed = context => validClient(context) && (!environments || environments.includes(context.environment));
  if (![store?.transact, now, protect, validate, randomBytes, schedule]
      .every(port => typeof port === 'function')) throw new Error('invalid-admission-configuration');
  const maxTime = Math.min(8640000000000000, Number.MAX_SAFE_INTEGER -
    Math.max(sessionMs, limits.replayMs, limits.windowMs));

  // Remember observations even while storage is unavailable or key derivation is pending.
  // All admission instances using this reference store share outstanding decisions.
  const domain = clockDomains.get(store) ?? { latest: 0, anomaly: null, epoch: {}, routes: new Map(), blocked: new Map() };
  clockDomains.set(store, domain);
  function fence() {
    const epoch = domain.epoch;
    return deadline => {
      if (deadline !== undefined) {
        const time = readTime();
        if (time === null || time >= deadline) return false;
      }
      return epoch === domain.epoch && !domain.anomaly;
    };
  }
  function quarantineClock() {
    domain.epoch = domain.anomaly = {};
  }
  function observe(time) {
    if (!Number.isSafeInteger(time) || time < domain.latest || time > maxTime) {
      quarantineClock();
      return false;
    }
    domain.latest = time;
    return true;
  }
  function readTime() {
    try {
      const time = now();
      if (observe(time)) return time;
    } catch { quarantineClock(); }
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
      let decision, calls = 0;
      const result = await store.transact((tx, q) => {
        if (++calls !== 1) throw new Error('repeated-transaction');
        decision = change(tx, q);
        return true;
      });
      return exact(result, ['status', 'value']) && result.status === 'committed' &&
        result.value === true && calls === 1 && decision !== undefined ? decision : unavailable;
    } catch {
      return unavailable;
    }
  }

  const readControl = tx => controlFor(tx, settings);

  async function timed(change, ingress = 0, ticket) {
    let cutoff, quarantine, current, sessionExpiry;
    const result = await commit((tx, q) => {
      const control = readControl(tx);
      if (http) validateQuotas(q, tx, control);
      const time = readTime();
      if (domain.anomaly || time === null || ingress === null || time < control.time || time < ingress) {
        quarantineClock();
        quarantine = domain.anomaly;
        // Quarantine previously open starts. Neither cleanup nor recovery resets the watermark.
        tx.set('control', { ...control, suspended: Boolean(http) || control.suspended,
          time: Math.max(control.time, domain.latest), generation: control.generation + 1 });
        return quarantine;
      }
      checkRows(tx, settings, time);
      tx.set('control', { ...control, time });
      current = fence();
      if (ticket && (!ticket.live() || ticket.period !== q.get('resource').bounds.from ||
          (!monitoringOnly && !covered(q.get('resource'), time)))) return unavailable;
      const value = change(tx, time, control, deadline => { cutoff = deadline; }, q);
      if (value.session) sessionExpiry = time + sessionMs;
      if (value.grant) cutoff = time + value.remainingMs;
      else if (value.start) cutoff = ingress + searchMs;
      else if (value.searchId || value.validated || value.until) cutoff = value.deadline;
      return value;
    });
    if (quarantine) {
      if (result === quarantine && domain.anomaly === quarantine) domain.anomaly = null;
      return unavailable;
    }
    if (result.suspended === false && !current()) return unavailable;
    // Commit acknowledgement can itself be delayed. Never restart a lifetime at publication.
    if (cutoff !== undefined && !result.reason) {
      const end = readTime();
      if (!current() || end === null || end >= cutoff) return unavailable;
      if (result.session && end >= sessionExpiry) return { grant: result.grant, remainingMs: cutoff - end };
      if (result.grant) return { ...result, remainingMs: cutoff - end };
    }
    return result;
  }

  async function issueStart(context, received, transact = timed) {
    if (!allowed(context)) return denied;
    const observed = readTime();
    const ingress = received === undefined ? observed : received;
    if (observed === null || !Number.isSafeInteger(ingress) || ingress < 0 || ingress > observed)
      return transact(() => unavailable, null);
    const { clientId, environment } = context;
    try {
      const start = await opaque(randomBytes, 'start', ingress);
      const id = await key('start', start);
      const client = await identities(key, clientId, observed);
      const environmentKey = await key('environment', environment);
      const deadline = ingress + searchMs;
      return transact((tx, time, control) => {
        if (control.suspended) return suspended;
        if (time >= deadline) return denied;
        if (!client.fresh(time) || tx.has(id)) return unavailable;
        if (maxGrants) sweep(tx, time, limits.cleanupBatch);
        if (!capacity(tx, limits, time, client)) return limited;
        const windowEnd = time + limits.windowMs;
        tx.set(id, { kind: 'start', client: client.current, environmentKey, generation: control.generation,
          ingress, admitted: time, deadline, windowEnd, expires: Math.max(deadline, windowEnd), spent: false });
        return { start };
      }, ingress);
    } catch {
      return unavailable;
    }
  }

  async function processChallenge(context, plan, enroll, reportDeadline, transact = timed) {
    if (!allowed(context) || !handleToken(context.start)) return denied;
    const { challenge, start, clientId, environment } = context;
    if (typeof challenge !== 'string' || !/^[!-~]{1,2048}$/.test(challenge)) return denied;
    const ingress = readTime();
    if (ingress === null) return transact(() => unavailable, ingress);
    try {
      const id = await key('start', start);
      const client = await identities(key, clientId, ingress);
      const environmentKey = await key('environment', environment);
      // The replay key intentionally spans all environments sharing this store.
      const replay = await key('challenge', challenge);
      const owner = await opaque(randomBytes, 'claim', ingress);
      const claim = await transact((tx, time, control) => {
        if (control.suspended) return suspended;
        const row = tx.get(id);
        if (!row || row.kind !== 'start' || row.spent || row.deadline <= time ||
            !client.matches(row.client) || row.environmentKey !== environmentKey ||
            row.generation !== control.generation || tx.get(replay)?.expires > time) return denied;
        if (plan) {
          if (!plan.current()) return unavailable;
          sweep(tx, time, limits.cleanupBatch);
          if (grantSlots(tx, time) >= maxGrants) return limited;
        }
        tx.set(id, { ...row, spent: true });
        tx.set(replay, { kind: 'claim', owner, startKey: id, state: 'pending',
          validationEnd: time + limits.validationMs, claimed: time, ingress: row.ingress, reserved: Boolean(plan),
          reserveUntil: plan ? row.deadline : 0, expires: time + limits.replayMs });
        return { deadline: row.deadline, until: Math.min(row.deadline, time + limits.validationMs),
          generation: control.generation, time };
      }, ingress);
      if (claim.reason) return claim;
      if (!exact(claim, ['deadline', 'until', 'generation', 'time']) ||
          !Object.values(claim).every(Number.isSafeInteger) || claim.until > claim.deadline ||
          claim.deadline <= claim.time || claim.deadline > claim.time + searchMs) return unavailable;
      reportDeadline?.(claim.deadline);
      const time = readTime();
      const outcome = time === null || time < claim.time || (plan && !plan.current()) ? 'uncertain' :
        await validation(validate, schedule, { challenge, start, environment, deadline: claim.until }, claim.until - time);
      // A preparatory failure leaves a spent pending claim, never an exchangeable marker.
      const prepared = plan && outcome === 'validated' ?
        await prepareGrant(plan, key, purpose => opaque(randomBytes, purpose, ingress)) : undefined;
      const session = enroll && prepared ? await opaque(randomBytes, 'session', start) : null;
      const sessionKey = session && await key('session', session);
      const preparedAt = session ? readTime() : time;
      const issuance = session && preparedAt !== null && await identities(key, clientId, preparedAt);
      return await transact((tx, end, control) => {
        const row = tx.get(replay);
        if (!row || row.state !== 'pending' || row.owner !== owner || row.startKey !== id ||
            row.claimed !== claim.time || row.expires <= end) return unavailable;
        const current = control.generation === claim.generation && !control.suspended &&
          end < claim.until && (!plan || plan.current());
        tx.set(replay, { ...row, state: current ? outcome : 'uncertain' });
        if (!current || outcome === 'uncertain') return unavailable;
        if (outcome === 'failed') return denied;
        if (!plan) return { validated: true, deadline: claim.deadline };
        const startRow = tx.get(id);
        if (!startRow?.spent || startRow.deadline !== claim.deadline || row.reserveUntil !== claim.deadline ||
            !client.matches(startRow.client) || startRow.environmentKey !== environmentKey ||
            startRow.generation !== control.generation) throw new Error('lost-start');
        const result = publish(tx, prepared, { startKey: id, client: startRow.client, environmentKey, generation: control.generation,
          claimed: claim.time, issued: end, ingress: startRow.ingress, expires: claim.deadline }, claim.deadline - end);
        if (!session) return result;
        if (tx.has(sessionKey)) throw new Error('collision');
        sweep(tx, end, limits.cleanupBatch);
        // Trust is optional. Saturation must not consume reserved grant capacity.
        if (!issuance.fresh(end) || [...tx.values()].filter(r => r.kind === 'session').length >= maxSessions)
          return result;
        tx.set(sessionKey, { kind: 'session', issued: end, expires: end + sessionMs,
          client: issuance.current, environmentKey, generation: control.generation });
        return { ...result, session };
      }, preparedAt);
    } catch {
      return unavailable;
    }
  }

  async function trustedAction(context, session, start, plan) {
    if (!maxSessions || !handleToken(session) || (plan && !handleToken(start))) return denied;
    const ingress = readTime();
    if (ingress === null) return timed(() => unavailable, null);
    try {
      const id = await key('session', session);
      const client = await identities(key, context.clientId, ingress);
      const environmentKey = await key('environment', context.environment);
      const startKey = plan && await key('start', start);
      const prepared = plan && await prepareGrant(plan, key, purpose => opaque(randomBytes, purpose, ingress));
      return await timed((tx, time, control) => {
        const row = tx.get(id);
        if (!row || row.expires <= time || !client.matches(row.client) ||
            row.environmentKey !== environmentKey || row.generation !== control.generation) return denied;
        if (!plan) {
          tx.delete(id);
          return { invalidated: true };
        }
        if (control.suspended) return suspended;
        const entry = tx.get(startKey);
        if (!entry || entry.spent || entry.deadline <= time || !client.matches(entry.client) ||
            entry.environmentKey !== environmentKey || entry.generation !== control.generation) return denied;
        if (!plan.current()) return unavailable;
        sweep(tx, time, limits.cleanupBatch);
        if (grantSlots(tx, time) >= maxGrants) return limited;
        tx.set(startKey, { ...entry, spent: true });
        return publish(tx, prepared, { startKey, client: entry.client, environmentKey,
          generation: control.generation, claimed: null, issued: time, ingress: entry.ingress, expires: entry.deadline }, entry.deadline - time);
      }, ingress);
    } catch {
      return unavailable;
    }
  }

  // Installation is explicit. A missing singleton on a subsequent request never seeds a new pool.
  function install(seed) {
    if (!validBounds(seed)) return Promise.resolve(unavailable);
    const bounds = structuredClone(seed);
    return commit((tx, q) => {
      const time = readTime();
      if (tx.size || time === null || domain.anomaly) return unavailable;
      initialize(q, bounds);
      tx.set('control', { policy, time, generation: 0, suspended: true });
      return { suspended: true };
    });
  }

  // Only swap quota ceilings while stopped. Reopen through a new matching authority.
  function replaceLimits(next) {
    const replacement = configuration({ ...limits, maxGrants, environments, http: next });
    return timed((tx, time, control) => {
      if (!control.suspended || replacement.http.delayMs !== http.delayMs) return denied;
      domain.epoch = {};
      const generation = control.generation + 1;
      tx.set('control', { ...control, time, generation, policy: replacement.policy });
      return { generation };
    });
  }

  function rollover(seed, reconciled) {
    if (!validBounds(seed)) return Promise.resolve(unavailable);
    const bounds = structuredClone(seed);
    return timed((tx, time, control, _, q) => {
      if (!control.suspended || reconciled !== true || bounds.from < q.get('resource').bounds.until ||
          bounds.from > time || bounds.visibleUntil <= time) return denied;
      // The operator-supplied carry vector captures outstanding liabilities after reconciliation.
      resetResources(q, bounds);
      return { suspended: true };
    });
  }

  function globalSwitch(value) {
    if (value) {
      domain.epoch = {};
      domain.pendingStop = true;
    }
    const epoch = domain.epoch;
    return timed((tx, time, control, _, q) => {
      if (!value && (domain.pendingStop || (!monitoringOnly && !headroom(q.get('resource'), time)) || domain.anomaly)) return unavailable;
      tx.set('control', { ...control, time, suspended: value, generation: control.generation + Number(value) });
      return { suspended: value };
    }).then(result => {
      if (result.suspended === true && epoch === domain.epoch) domain.pendingStop = false;
      return result;
    });
  }

  async function switchDealer(id, value, automatic, cause) {
    if (!dealers.includes(id) || typeof value !== 'boolean') return denied;
    const kind = automatic ? 'automatic' : 'manual';
    const marker = id + ':' + kind;
    if (value) {
      domain.routes.set(id, {});
      // Either stop fences the route. Each acknowledgement clears only its own pending hold.
      domain.blocked.set(marker, domain.routes.get(id));
    }
    const token = domain.blocked.get(marker);
    let event;
    const result = await timed((_tx, time, _control, _, q) => {
      const route = q.get(id);
      // Reconciliation must also revoke the old epoch if a required hold write aborted.
      if (!value && !automatic && domain.blocked.has(marker)) return unavailable;
      if (value || domain.blocked.has(marker)) {
        if (!Number.isSafeInteger(route.epoch + 1)) throw new Error('epoch');
        route.epoch++;
      }
      route[kind] = value;
      if (automatic && value) event = { id, epoch: route.epoch, time };
      return { suspended: held(route) };
    });
    if (!result.reason && token === domain.blocked.get(marker)) domain.blocked.delete(marker);
    // Never put optional evidence on the safety-critical commit path.
    if (result.suspended === true && event) {
      try { await store.recordRestriction?.(event, cause); } catch { /* The confirmed hold stands. */ }
    }
    return result;
  }

  async function open(context, ingress) {
    if (!observe(ingress)) return timed(() => unavailable, null);
    const current = fence(), markers = new Map(domain.routes);
    const paid = await timed((tx, time, control, _, q) => {
      // Preserve historical estimates for rollback. BETA uses provider analytics.
      const resource = q.get('resource');
      const result = monitoringOnly ? { period: resource.bounds.from, warning: false } : precharge(q, time);
      if (result.reason) {
        domain.epoch = {};
        if (!control.suspended)
          tx.set('control', { ...control, time, suspended: true, generation: control.generation + 1 });
        return result;
      }
      const epochs = new Map(dealers.filter(id => !held(q.get(id))).map(id => [id, q.get(id).epoch]));
      return { ...result, epochs, until: monitoringOnly ? Number.MAX_SAFE_INTEGER : resource.bounds.visibleUntil };
    }, ingress);
    if (paid.reason || !current()) return paid.reason ? paid : unavailable;
    const { epochs, period, until } = paid;
    if (context.period !== undefined && context.period !== period) return unavailable;
    const live = () => current(until) && !domain.pendingStop;
    const active = id => epochs.has(id) && markers.get(id) === domain.routes.get(id) &&
      !domain.blocked.has(id + ':manual') && !domain.blocked.has(id + ':automatic') && live();
    return { authority: authorityFor(context, { epochs, period, live, active, cutoff: ingress + verificationMs }),
      warning: paid.warning };
  }

  function budgetFor(input, ticket, check) {
    let next = 0, permit;
    const { dealerId } = input;
    return Object.freeze({
      async reserve(charge, hop) {
        if (hop !== next || permit || charge.dealerId !== dealerId || charge.method !== 'html' ||
            charge.searchId !== input.searchId || !ticket.active(dealerId)) return false;
        next = -1;
        const result = await check(input, true, (q, row, grant, slot, time) => {
          const cutoff = Math.min(row.expires, ticket.cutoff);
          if (charge.deadline !== cutoff) return denied;
          sweepQuotas(q, time, limits.cleanupBatch);
          if (!reserve(q, row, { dealerId, grant, slot, hop, cutoff, policy: charge.limits,
              epoch: ticket.epochs.get(dealerId) }, time, http)) return limited;
          return { hop, end: Math.min(cutoff, time + http.delayMs) };
        });
        if (!result.end || !ticket.active(dealerId)) return false;
        permit = result;
        return true;
      },
      take(hop) {
        const saved = permit;
        permit = null;
        const time = readTime();
        if (!saved || saved.hop !== hop || time === null || !ticket.active(dealerId) || domain.latest >= saved.end) return false;
        next = hop + 1;
        return true;
      },
      recordFailure: observation => store.recordFailure?.(dealerId, now(), observation),
      restrict: cause => switchDealer(dealerId, true, true, cause),
    });
  }

  const inspect = () => timed((_tx, _time, control) => ({ suspended: control.suspended }));

  // Bind trusted ingress context outside request JSON. The standalone marker is never accepted.
  function authorityFor(context, ticket) {
    if (!maxGrants || !allowed(context)) throw new Error('invalid-authority-context');
    const trusted = Object.freeze({ clientId: context.clientId, environment: context.environment,
      received: context.received, period: context.period });
    if (http && !ticket) return Object.freeze({ open: ingress => open(trusted, ingress) });
    const transact = (change, ingress) => timed(change, ingress, ticket);
    let winner;
    function check(input, recheck, reservation) {
      const ingress = readTime();
      if (ingress === null) return transact(() => unavailable, null);
      if (ticket && (typeof input.current !== 'function' || input.method !== 'html' || !ticket.active(input.dealerId))) return denied;
      const route = ticket && { epoch: ticket.epochs.get(input.dealerId), cutoff: ticket.cutoff,
        current: q => ticket.active(input.dealerId) && input.current() &&
          !held(q.get(input.dealerId)) && q.get(input.dealerId).epoch === ticket.epochs.get(input.dealerId),
        reservation,
        charge(q, client, time) {
          sweepQuotas(q, time, limits.cleanupBatch);
          return charge(q, client, time, http);
        } };
      return redeem(input, trusted, key, change => transact(change, ingress), recheck,
        id => identities(key, id, ingress), route);
    }
    async function issue(input, enroll, session) {
      const plan = input && grantPlan(input);
      if (!plan) return denied;
      if (!plan.entries.length) return { grant: null, remainingMs: 0 };
      const current = input.current ?? (() => true);
      if (typeof current !== 'function') return denied;
      if (ticket) {
        if (!Array.isArray(input.routes) || input.routes.length !== plan.entries.length) return denied;
        for (const [i, entry] of plan.entries.entries()) {
          const id = input.routes[i];
          if (entry[1] !== 'html' || !ticket.active(id)) return denied;
          entry.push(id, ticket.epochs.get(id));
        }
      }
      const checked = { ...plan, current: () => current() === true &&
        (!ticket || input.routes.every(ticket.active)) };
      if (session !== undefined) return trustedAction(trusted, session, input.start, checked);
      return processChallenge({ ...trusted, start: input.start, challenge: input.challenge },
        checked, enroll, input.reportDeadline, transact);
    }
    return Object.freeze({
      observe, fence,
      ...(ticket && { active: ticket.active, live: ticket.live,
        budget() {
          if (!winner) throw new Error('no-consumption');
          const budget = budgetFor(winner, ticket, check);
          winner = undefined;
          return budget;
        } }),
      async recordRejected(time) {
        const valid = observe(time);
        await timed(() => unavailable, valid ? time : null);
      },
      async available({ path, redemption, ingress }) {
        if (!ticket && ingress !== undefined && !observe(ingress)) return transact(() => unavailable, null);
        if (path !== '/v1/capabilities')
          return redemption ? check(redemption, true) : transact((_tx, _time, control) => ({ suspended: control.suspended }));
        // The host may shorten the start lifetime by charging transit to the writer.
        const received = trusted.received === undefined ? ingress : Math.min(ingress, trusted.received);
        const result = await issueStart(trusted, received, transact);
        if (result.reason === 'suspended') return { suspended: true };
        if (result.reason) return result;
        return exact(result, ['start']) && handleToken(result.start) ?
          { suspended: false, start: result.start } : unavailable;
      },
      issue: input => issue(input, false),
      issueWithSession: input => maxSessions ? issue(input, true) : Promise.resolve(denied),
      issueTrusted: (input, session) => issue(input, false, session ?? null),
      invalidate: session => trustedAction(trusted, session),
      async consume(input) {
        const result = await check(input, false);
        if (ticket && result.searchId) winner = Object.freeze({ ...input, searchId: result.searchId });
        return result;
      },
    });
  }

  return {
    ...(!http && { issueStart, checkChallenge: context => processChallenge(context) }),
    ...(http && { install, replaceLimits,
      status: id => dealers.includes(id) ? timed((_tx, time, control, _, q) => {
        const { manual, automatic, times } = q.get(id);
        return { suspended: control.suspended, manual, automatic, monitoringOnly, dealerDay: http.day,
          dealerUsed: times.filter(t => t > time - 86400000).length, ...resourceStatus(q.get('resource'), time) };
      }) : denied,
      suspendDealer: (id, value) => switchDealer(id, value, false),
      reconcileDealer: id => switchDealer(id, false, true), rollover }),
    authorityFor: context => authorityFor(context), inspect,
    advancePolicy: () => timed((tx, time, control) => {
      domain.epoch = {};
      const generation = control.generation + 1;
      tx.set('control', { ...control, time, generation });
      return { generation };
    }),
    suspend(value) {
      if (typeof value !== 'boolean') return Promise.resolve(denied);
      if (http) return globalSwitch(value);
      return commit(tx => {
        const control = readControl(tx);
        if (value) domain.epoch = {};
        tx.set('control', { ...control, suspended: value, generation: control.generation + Number(value) });
        return { suspended: value };
      });
    },
    cleanup: () => timed((tx, time, control, _, q) => {
      const { removed } = sweep(tx, time, limits.cleanupBatch);
      return { removed: removed + (http ? sweepQuotas(q, time, limits.cleanupBatch - removed) : 0) };
    }),
  };
}
