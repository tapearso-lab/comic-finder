import { bytes, dealerCeiling, exact, handleToken, identifier, parseRequest } from './contracts.mjs';
import { dispatch, eligible, snapshot, unchanged } from './dispatch.mjs';
import { capabilities, choose, identity, partition } from './scope.mjs';
import { unknown } from './results.mjs';

import { dealers as httpDealers, htmlLimits, safeguards, verificationMs } from './configuration.mjs';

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
export function createGateway({ release, planners, policies: routes = [], authority: root, budget: external, sendOnce,
  now = Date.now, diagnostic = () => {}, dealerLimit }) {
  const limitDealers = dealerCeiling(dealerLimit);
  const versions = new Map(planners.map(p => [p.revision, p]));
  if (!identifier(release) || !versions.size || versions.size > 2 || versions.size !== planners.length ||
      !planners.every(p => identifier(p.revision))) throw new Error('invalid-release');
  const offered = root?.open ? routes.filter(p => p.method === 'html' && httpDealers.includes(p.dealerId) &&
    !p.quotaQualified && p.limits?.search <= htmlLimits.search) : routes;
  const saved = new Map(offered.map(policy => [policy, snapshot(policy)]));

  return async function handle(envelope) {
    const reject = (status, reason) => reply(status, { reason });
    try {
      function sample() {
        try { return now(); } catch { return NaN; }
      }
      const ingress = sample();
      const opened = root?.open && await root.open(ingress);
      if (opened?.reason) return denial(opened.reason);
      if (opened?.warning) diagnostic('resource-warning');
      const authority = opened ? opened.authority : root;
      const policies = opened ? offered.map(p =>
        authority.active(p.dealerId) ? p : { ...p, suspended: true }) : offered;
      const configured = policies.filter(eligible);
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
        if (!opened) await authority?.recordRejected?.(ingress);
        return reject(status, reason);
      }
      if (limit && typeof body === 'string' && (body.length > limit || bytes(body) > limit))
        return rejectIngress(413, 'request-too-large');
      const request = parseRequest(envelope, limitDealers);
      if (!request) return rejectIngress(400, 'invalid-request');
      if (request.path === '/health') {
        if (!opened) authority?.observe?.(ingress);
        return reply(200, { ok: true });
      }
      const fence = authority?.fence?.() ?? (() => true);
      const authorized = deadline => fence(deadline) && (!opened || authority.live());
      const active = id => !opened || authority.active(id);
      const started = opened ? ingress : observe(ingress);
      const ready = configured.length && sendOnce && (opened || external?.reserve) && authority?.issue && authority?.consume;
      const readState = () => authority.available({ path, release, ingress: started });
      const state = ready ? await readState() : { suspended: true };
      const invalid = availability(state, path === '/v1/capabilities');
      if (invalid) return invalid;
      const { suspended, start } = state;
      if (path === '/v1/capabilities') {
        if (!suspended && !authorized(started + safeguards.searchMs)) return denial('unavailable');
        const masks = capabilities(configured, !suspended, limitDealers);
        if (opened) for (const row of masks) if (!active(row[0])) row[2] = 0;
        return reply(200, { release, apiVersion: 1, plannerRevisions: [...versions.keys()], suspended,
          dealers: masks, ...(!suspended && { start }) });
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
          active(id) && unchanged(policy, saved.get(policy)) && choose(link, policies, id) === policy);
        let expires = started + safeguards.searchMs;
        const reportDeadline = value => { expires = Math.min(expires, value); };
        clock();
        const issued = await authority.issue({ current, reportDeadline, challenge: request.challenge, start: request.start,
          routes: Object.freeze(selections.map(s => s.id)),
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
      const current = () => authorized() && active(dealerId) && unchanged(selected, policy) &&
        choose(link, policies, dealerId) === selected;
      if (!policy || !current()) return denial('unavailable');
      const { method } = policy;
      const { binding, linkDigest } = await identity(request, dealerId, linkIndex, link, method);
      if (linkDigest !== request.linkDigest) return reject(400, 'invalid-link');
      const identityContext = Object.freeze({ grant: request.grant, binding, method, dealerId, current,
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
      const deadline = Math.min(started + verificationMs, scope.deadline);
      let result, ports;
      try {
        const stopped = await recheck();
        if (stopped || !current()) {
          if (!opened) return stopped ?? denial('unavailable');
          result = unknown(method, 'unavailable');
        } else {
          ports = { budget: opened ? authority.budget() : external, sendOnce, now: clock,
            current, available: async () => !await recheck() };
          result = await dispatch(policy, link, snapshot(request.criteria), scope, ports, deadline);
        }
        if (result.outcome !== 'unverified' && (await recheck() || !current()))
          result = unknown(policy.method, 'unavailable');
        if (clock() >= deadline) result = unknown(policy.method, 'timeout');
      } catch {
        result = unknown(policy.method, 'unavailable');
      }
      if (result.outcome === 'unverified') {
        diagnostic(result.reason);
        if (ports?.observation) {
          try {
            if (result.reason === 'timeout' && ports.observation.reason === 'recheck')
              ports.observation.reason = 'timeout';
            Promise.resolve(ports.budget.recordFailure?.(ports.observation)).catch(() => {});
          } catch { /* Best effort only. */ }
        }
      }
      return reply(200, { binding, ...result });
    } catch {
      return reject(503, 'unavailable');
    }
  };
}
