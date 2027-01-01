import { observationFor } from './failures.mjs';
import { restriction } from './restrictions.mjs';
import { htmlLimits } from './configuration.mjs';
import { bytes, identifier } from './contracts.mjs';
import { normalizeResult, unknown } from './results.mjs';

const maxBytes = 1024 * 1024;

const forbidden = /method|override|token|auth|credential|secret|password|key|signature$|cookie|redirect|url|callback/i;

export function eligible(policy) {
  const { method, dealerId, methodId, limits } = policy;
  return policy.authorized === true && policy.qualified === true &&
    identifier(dealerId) && identifier(methodId) && ['html', 'api'].includes(method) &&
    limits && ['minute', 'day', 'search'].every(key => Object.hasOwn(limits, key)) &&
    Object.entries(limits).every(([key, n]) => ['second', 'minute', 'day', 'search'].includes(key) &&
      Number.isSafeInteger(n) && n > 0) &&
    (method !== 'html' || (limits.minute <= htmlLimits.minute && limits.day <= htmlLimits.day));
}

// Exact serialized HTTPS endpoint and a closed query vocabulary. Values are data only.
export function allowed(raw, endpoint, parameters) {
  if (typeof raw !== 'string' || raw.length > 8192 || /[\s#\\]|%(?![\da-f]{2})/i.test(raw)) return false;
  let url;
  try { url = new URL(raw); } catch { return false; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      url.origin + url.pathname !== endpoint || raw !== endpoint + url.search) return false;
  const counts = new Map();
  for (const [key, value] of url.searchParams) {
    const grader = endpoint === 'https://reececomics.com/search' && key === 'grading_company[]';
    if (!Object.hasOwn(parameters, key) || forbidden.test(key) || (!grader && !/^[a-zA-Z0-9_-]+$/.test(key)) ||
        /[\u0000-\u001f\u007f\ufffd]/.test(value)) return false;
    const rule = parameters[key];
    const n = (counts.get(key) ?? 0) + 1;
    if ((n > 1 && rule.repeat !== true) || rule.accept(value) !== true) return false;
    counts.set(key, n);
  }
  return Object.entries(parameters).every(([name, rule]) => rule.optional === true || counts.has(name));
}

// Snapshot trusted plain policy data without freezing caller-owned objects.
// Reviewed predicate functions are immutable code references, never serialized.
export function snapshot(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return Object.freeze(value.map(snapshot));
  return Object.freeze(Object.fromEntries(Object.entries(value).map(([k, v]) => [k, snapshot(v)])));
}

export function unchanged(live, saved) {
  if (live === saved) return true;
  if (!live || !saved || typeof live !== 'object' || typeof saved !== 'object' ||
      Array.isArray(live) !== Array.isArray(saved)) return false;
  const keys = Object.keys(saved);
  return Object.keys(live).length === keys.length &&
    keys.every(k => Object.hasOwn(live, k) && unchanged(live[k], saved[k]));
}

export async function dispatch(policy, link, criteria, scope, ports, deadline) {
  const { method, dealerId, limits, parameters, endpoint } = policy;
  const fail = reason => unknown(method, reason);
  if (policy.quotaQualified === true && typeof ports.budget.feedback !== 'function') return fail('quota');
  if (method !== scope.method) return fail('unavailable');
  const api = method === 'api';
  let url = api ? endpoint + '?' + new URLSearchParams(policy.parametersFor(criteria, link)) : link.url;
  const charge = Object.freeze({ dealerId, method, searchId: scope.searchId, limits, deadline });
  for (let hop = 0; hop <= 1; hop++) {
    if (!allowed(url, hop ? policy.redirectEndpoint : endpoint, parameters)) return fail('destination');
    if (ports.now() >= deadline) return fail('timeout');
    if (hop && !await ports.available()) return fail('unavailable');
    if (!ports.current()) return fail('unavailable');
    if (await ports.budget.reserve(charge, hop) !== true) return fail('budget');
    if (ports.now() >= deadline) return fail('timeout');
    if (!await ports.available()) return fail('unavailable');
    if (ports.now() >= deadline) return fail('timeout');
    if (!ports.current()) return fail('unavailable');
    if (ports.budget.take && !ports.budget.take(hop)) return fail('budget');
    // The transport must disable automatic redirects and retries, and enforce streaming limits.
    const observation = observationFor(dealerId);
    if (observation) ports.observation = observation;
    const response = await ports.sendOnce({
      ...(observation && { observation }),
      dealerId, url, method: 'GET', authentication: api ? 'header' : 'none',
      redirect: 'manual', credentials: 'omit', deadline, maxBytes,
    });
    if (observation) {
      observation.status = response.status;
      observation.size ??= response.transferred;
      if (observation.reason === 'request') observation.reason = 'incomplete';
    }
    const cause = ports.budget.restrict && restriction(response);
    if (cause) {
      if (observation) observation.reason = 'restricted';
      await ports.budget.restrict(cause);
      return fail('restricted-or-failed');
    }
    if (ports.now() >= deadline) {
      if (observation) observation.reason = 'timeout';
      return fail('timeout');
    }
    if (policy.quotaQualified === true && response.remaining !== undefined) {
      if (!Number.isSafeInteger(response.remaining) || response.remaining < 0 ||
          await ports.budget.feedback({ dealerId, method, remaining: response.remaining }) !== true)
        return fail('quota');
    }
    if (ports.now() >= deadline) {
      if (observation) observation.reason = 'timeout';
      return fail('timeout');
    }
    if (![response.transferred, response.decoded].every(n => Number.isSafeInteger(n) && n >= 0 && n <= maxBytes) ||
        response.complete !== true) return fail('incomplete');
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      if (api || hop || !policy.redirectEndpoint ||
          response.location !== policy.redirectEndpoint + new URL(url).search) return fail('redirect');
      url = response.location;
      continue;
    }
    if (response.status !== 200) return fail('restricted-or-failed');
    if (typeof response.body !== 'string' || bytes(response.body) !== response.decoded) return fail('incomplete');
    if (observation) observation.reason = 'internal';
    const facts = policy.classify(response.body, criteria, link, observation);
    if (observation && !facts && observation.reason === 'internal') observation.reason = 'rejected';
    const proven = facts?.fidelity === 'broadened' &&
      policy.provesSuperset?.({ criteria, link, url, facts, method }) === true;
    const result = normalizeResult(method, facts, proven);
    if (observation && facts) observation.reason = result.outcome === 'unverified' ? 'result' : 'recheck';
    return result;
  }
}
