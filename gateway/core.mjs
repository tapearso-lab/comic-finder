import { bytes, digest, identifier, parseRequest, validGrant } from './contracts.mjs';
import { dispatch, eligible } from './dispatch.mjs';
import { unknown } from './results.mjs';

const safeguards = Object.freeze({ ipMinute: 20, ipHour: 120, globalDay: 5000, searchMs: 30000 });

function reply(status, data) {
  const body = JSON.stringify(data);
  return bytes(body) <= 2048 ? { status, body } : reply(503, { reason: 'unavailable' });
}

async function identify(planner, request, policies) {
  const { criteria, plannerRevision } = request;
  const { dealers } = planner.plan(criteria);
  const ids = request.dealerIds ?? [request.dealerId];
  const links = [];
  for (const dealerId of ids) {
    const matches = dealers.filter(dealer => dealer.dealerId === dealerId);
    if (matches.length !== 1 || !matches[0].links.length || matches[0].links.length > 64) return;
    for (const [index, link] of matches[0].links.entries()) {
      if (request.linkIndex !== undefined && index !== request.linkIndex) continue;
      if (link.kind !== 'nativeGet') return;
      const choices = policies.filter(p => p.dealerId === dealerId && p.methodId === link.methodId);
      const policy = choices.find(p => p.method === 'api') ?? choices[0];
      if (!policy || choices.filter(p => p.method === policy.method).length !== 1) return;
      const linkDigest = await digest(link.url);
      if (request.linkDigest !== undefined && linkDigest !== request.linkDigest) return;
      const binding = await digest(JSON.stringify([1, plannerRevision, criteria, dealerId, index, linkDigest, policy.method]));
      links.push({ binding, policy, link });
      if (links.length > 64) return;
    }
  }
  return links.length ? links : undefined;
}

// One provider adapter supplies request-local enforcement context, never client-selected routing.
export function createGateway({ release, planners, policies = [], authority, budget, sendOnce,
  now = Date.now, diagnostic = () => {} }) {
  const versions = new Map(planners.map(p => [p.revision, p]));
  if (!identifier(release) || !versions.size || versions.size > 2 || versions.size !== planners.length ||
      !planners.every(p => identifier(p.revision))) throw new Error('invalid-release');
  const configured = policies.filter(eligible);
  return async function handle(envelope) {
    const reject = (status, reason) => reply(status, { reason });
    try {
      const started = now();
      const request = parseRequest(envelope);
      if (!request) return reject(400, 'invalid-request');
      if (request.path === '/health') return reply(200, { ok: true });
      const active = configured.length && sendOnce && budget?.reserve && authority?.issue && authority?.consume &&
        await authority.available() === true ? configured : [];
      if (request.path === '/v1/capabilities') return reply(200, {
        release, apiVersion: 1, plannerRevisions: [...versions.keys()], suspended: !active.length,
        methods: active.map(({ dealerId, methodId, method }) => ({ dealerId, methodId, method })),
      });
      const planner = versions.get(request.plannerRevision);
      if (!planner) return reject(409, 'incompatible-planner');
      if (!active.length) return reject(503, 'suspended');
      const links = await identify(planner, request, active);
      if (!links) return reject(400, 'invalid-link');
      if (request.path === '/v1/authorize') {
        const grant = await authority.issue({ challenge: request.challenge,
          bindings: links.map(item => item.binding), safeguards });
        return validGrant(grant) ? reply(200, { grant }) : reject(403, 'denied');
      }
      const [{ binding, policy, link }] = links;
      const scope = await authority.consume({ grant: request.grant, binding, safeguards });
      if (!identifier(scope?.searchId) || !Number.isSafeInteger(scope.deadline) ||
          scope.deadline <= now() || scope.deadline > now() + safeguards.searchMs) return reject(403, 'denied');
      const deadline = Math.min(started + 10000, scope.deadline);
      let result;
      try {
        result = await dispatch(policy, link, request.criteria, scope, { budget, sendOnce, now }, deadline);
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
