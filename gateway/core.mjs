import { bytes, dealerCeiling, exact, handleToken, identifier, parseRequest } from './contracts.mjs';
import { dispatch, eligible, snapshot, unchanged } from './dispatch.mjs';
import { capabilities, choose, identity, partition } from './scope.mjs';
import { unknown } from './results.mjs';

const safeguards = Object.freeze({ ipMinute: 20, ipHour: 120, globalDay: 5000, searchMs: 30000 });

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
      const started = now();
      const { path, body } = envelope ?? {};
      const limit = path === '/v1/authorize' ? 8192 : path === '/v1/verify' ? 4096 : 0;
      if (limit && typeof body === 'string' && (body.length > limit || bytes(body) > limit))
        return reject(413, 'request-too-large');
      const request = parseRequest(envelope, limitDealers);
      if (!request) return reject(400, 'invalid-request');
      if (request.path === '/health') return reply(200, { ok: true });
      const ready = configured.length && sendOnce && budget?.reserve && authority?.issue && authority?.consume;
      const readState = () => authority.available({ path, release, ingress: started });
      const state = ready ? await readState() : { suspended: true };
      const invalid = availability(state, path === '/v1/capabilities');
      if (invalid) return invalid;
      const { suspended, start } = state;
      if (path === '/v1/capabilities') {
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
        const current = () => selections.every(({ id, link, policy }) =>
          unchanged(policy, saved.get(policy)) && choose(link, policies, id) === policy);
        const issued = await authority.issue({ current, challenge: request.challenge, start: request.start,
          plannerRevision: request.plannerRevision, generations: Object.freeze(generations),
          bindings: Object.freeze(bindings), scope: Object.freeze(scope), safeguards });
        const error = failure(issued, value => exact(value, ['grant', 'remainingMs']) &&
          (bindings.length ? handleToken(value.grant) && Number.isInteger(value.remainingMs) &&
            value.remainingMs > 0 && value.remainingMs <= safeguards.searchMs :
            value.grant === null && value.remainingMs === 0));
        if (error) return error;
        return reply(200, { ...issued, scope });
      }
      const { dealerId, linkIndex } = request;
      const link = snapshot(dealers.find(d => d.dealerId === dealerId)?.links[linkIndex]);
      if (!link || link.kind !== 'nativeGet') return reject(400, 'invalid-link');
      const selected = choose(link, policies, dealerId);
      if (typeof selected === 'string') return denial('denied');
      const policy = saved.get(selected);
      const current = () => unchanged(selected, policy) && choose(link, policies, dealerId) === selected;
      if (!policy || !current()) return denial('unavailable');
      const { method } = policy;
      const { binding, linkDigest } = await identity(request, dealerId, linkIndex, link, method);
      if (linkDigest !== request.linkDigest) return reject(400, 'invalid-link');
      const identityContext = Object.freeze({ grant: request.grant, binding, method,
        plannerRevision: request.plannerRevision, generation: policy.generation ?? 0 });
      const consumed = await authority.consume({ ...identityContext, safeguards });
      const time = now();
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
      const deadline = Math.min(started + 10000, scope.deadline);
      const ports = { budget, sendOnce, now, current, available: async () => !await recheck() };
      let result;
      try {
        result = await dispatch(policy, link, snapshot(request.criteria), scope, ports, deadline);
        if (result.outcome !== 'unverified' && (await recheck() || !current()))
          result = unknown(policy.method, 'unavailable');
        if (now() >= deadline) result = unknown(policy.method, 'timeout');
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
