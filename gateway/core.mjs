import { bytes, dealerCeiling, exact, handleToken, identifier, parseRequest } from './contracts.mjs';
import { dispatch, eligible, snapshot, unchanged } from './dispatch.mjs';
import { capabilities, choose, identity, partition } from './scope.mjs';
import { unknown } from './results.mjs';

import { safeguards, verificationMs } from './configuration.mjs';

function reply(status, data) {
  const body = JSON.stringify(data);
  return bytes(body) <= 2048 ? { status, body } : reply(503, { reason: 'unavailable' });
}

const statuses = { denied: 403, 'rate-limited': 429, suspended: 503, unavailable: 503 };
const denial = reason => reply(statuses[reason], { reason });

// Every authority port returns one closed success record or one closed denial.
function failure(value, valid) {
  if (value && Object.getPrototypeOf(value) === Object.prototype &&
      Reflect.ownKeys(value).every(key => typeof key === 'string' &&
        Object.getOwnPropertyDescriptor(value, key).enumerable &&
        Object.hasOwn(Object.getOwnPropertyDescriptor(value, key), 'value'))) {
    if (exact(value, ['reason']) && typeof value.reason === 'string' && Object.hasOwn(statuses, value.reason))
      return denial(value.reason);
    if (valid(value)) return;
  }
  return denial('unavailable');
}

function availability(value, capabilitiesRequest) {
  return failure(value, state => {
    if (typeof state.suspended !== 'boolean') return false;
    if (!state.suspended && capabilitiesRequest)
      return exact(state, ['suspended', 'start']) && handleToken(state.start);
    return exact(state, ['suspended']);
  });
}

// One provider adapter supplies request-local enforcement context, never client-selected routing.
export function createGateway({ release, planners, policies = [], authority, budget, sendOnce,
  now = Date.now, diagnostic = () => {}, dealerLimit }) {
  const limitDealers = dealerCeiling(dealerLimit);
  const versions = new Map(planners.map(p => [p.revision, p]));
  if (!identifier(release) || !versions.size || versions.size > 2 || versions.size !== planners.length ||
      !planners.every(p => identifier(p.revision))) throw new Error('invalid-release');
  const saved = new Map(policies.map(policy => [policy, snapshot(policy)]));
  const configured = policies.filter(eligible);
  return async function handle(envelope) {
    const reject = (status, reason) => reply(status, { reason });
    try {
      function sample() {
        try { return now(); } catch { return NaN; }
      }
      const ingress = sample();
      let last = 0;
      function observe(time) {
        if ((authority?.observe && !authority.observe(time)) || !Number.isSafeInteger(time) ||
            time < last || time > 8640000000000000) throw new Error('clock');
        last = time;
        return time;
      }
      const clock = () => observe(sample());
      const { path, body } = envelope ?? {};
      const limit = path === '/v1/authorize' ? 8192 : path === '/v1/verify' ? 4096 : 0;
      async function rejectIngress(status, reason) {
        await authority?.recordRejected?.(ingress);
        return reject(status, reason);
      }
      if (limit && typeof body === 'string' && (body.length > limit || bytes(body) > limit))
        return rejectIngress(413, 'request-too-large');
      const request = parseRequest(envelope, limitDealers);
      if (!request) return rejectIngress(400, 'invalid-request');
      if (request.path === '/health') {
        authority?.observe?.(ingress);
        return reply(200, { ok: true });
      }
      const authorized = authority?.fence?.() ?? (() => true);
      const started = observe(ingress);
      const ready = configured.length && sendOnce && budget?.reserve && authority?.issue && authority?.consume;
      const readState = () => authority.available({ path, release, ingress: started });
      const state = ready ? await readState() : { suspended: true };
      const invalid = availability(state, path === '/v1/capabilities');
      if (invalid) return invalid;
      const { suspended, start } = state;
      if (path === '/v1/capabilities') {
        if (!suspended && !authorized(started + safeguards.searchMs)) return denial('unavailable');
        return reply(200, { release, apiVersion: 1, plannerRevisions: [...versions.keys()], suspended,
          dealers: capabilities(configured, !suspended, limitDealers), ...(!suspended && { start }) });
      }
      const planner = versions.get(request.plannerRevision);
      if (!planner) return reject(409, 'incompatible-planner');
      if (suspended) return denial('suspended');
      const { dealers } = planner.plan(request.criteria);
      if (new Set(dealers.map(d => d.dealerId)).size !== dealers.length)
        return reject(409, 'incompatible-planner');
      if (path === '/v1/authorize') {
        const { scope, bindings, generations, selections } = await partition(dealers, request, policies);
        const current = () => authorized() && selections.every(({ id, link, policy }) =>
          unchanged(policy, saved.get(policy)) && choose(link, policies, id) === policy);
        let expires = started + safeguards.searchMs;
        const reportDeadline = value => { expires = Math.min(expires, value); };
        clock();
        const issued = await authority.issue({ current, reportDeadline, challenge: request.challenge, start: request.start,
          plannerRevision: request.plannerRevision, generations: Object.freeze(generations),
          bindings: Object.freeze(bindings), scope: Object.freeze(scope), safeguards });
        const error = failure(issued, value => exact(value, ['grant', 'remainingMs']) &&
          (bindings.length ? handleToken(value.grant) && Number.isInteger(value.remainingMs) &&
            value.remainingMs > 0 && value.remainingMs <= safeguards.searchMs :
            value.grant === null && value.remainingMs === 0));
        if (error) return error;
        const remaining = expires - clock();
        if (!current() || !Number.isSafeInteger(remaining) || remaining <= 0) return denial('unavailable');
        return reply(200, { grant: issued.grant, remainingMs: Math.min(remaining, issued.remainingMs), scope });
      }
      const { dealerId, linkIndex } = request;
      const link = snapshot(dealers.find(d => d.dealerId === dealerId)?.links[linkIndex]);
      if (!link || link.kind !== 'nativeGet') return reject(400, 'invalid-link');
      const selected = choose(link, policies, dealerId);
      if (typeof selected === 'string') return denial('denied');
      const policy = saved.get(selected);
      const current = () => authorized() && unchanged(selected, policy) && choose(link, policies, dealerId) === selected;
      if (!policy || !current()) return denial('unavailable');
      const { method } = policy;
      const { binding, linkDigest } = await identity(request, dealerId, linkIndex, link, method);
      if (linkDigest !== request.linkDigest) return reject(400, 'invalid-link');
      const identityContext = Object.freeze({ grant: request.grant, binding, method,
        plannerRevision: request.plannerRevision, generation: policy.generation ?? 0 });
      clock();
      const consumed = await authority.consume({ ...identityContext, safeguards });
      const time = clock();
      const error = failure(consumed, value => exact(value, ['searchId', 'deadline']) &&
        identifier(value.searchId) && Number.isSafeInteger(value.deadline) &&
        value.deadline > time && value.deadline <= time + safeguards.searchMs);
      if (error) return error;
      const scope = Object.freeze({ ...consumed, method, binding });
      const recheck = async () => {
        const next = await authority.available({ path, release,
          redemption: { ...identityContext, searchId: scope.searchId } });
        return availability(next, false) ?? (next.suspended ? denial('suspended') : undefined);
      };
      const stopped = await recheck();
      if (stopped) return stopped;
      if (!current()) return denial('unavailable');
      const deadline = Math.min(started + verificationMs, scope.deadline);
      const ports = { budget, sendOnce, now: clock, current, available: async () => !await recheck() };
      let result;
      try {
        result = await dispatch(policy, link, snapshot(request.criteria), scope, ports, deadline);
        if (result.outcome !== 'unverified' && (await recheck() || !current()))
          result = unknown(policy.method, 'unavailable');
        if (clock() >= deadline) result = unknown(policy.method, 'timeout');
      } catch {
        result = unknown(policy.method, 'unavailable');
      }
      if (result.outcome === 'unverified') diagnostic(result.reason);
      return reply(200, { binding, ...result });
    } catch {
      return reject(503, 'unavailable');
    }
  };
}
