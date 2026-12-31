import { advertised, bytes, canonical, decodeScope, digest, exact, handleToken, identifier,
  searchMs, token, verificationMs } from './verification-wire.mjs';
import { daleId, daleSearch, highGradeSearch, reecesScope, superworldId, superworldSearch } from './reeces-scope.mjs';
import { aggregate } from './verification-results.mjs';

export const highGradeId = 'high-grade-comics';
const methodFor = dealer => dealer.dealerId === superworldId ? 'custom' : 'advanced';
export function eligibleDealer(dealer) {
  return ['reeces-rare-comics', highGradeId, superworldId, daleId].includes(dealer.dealerId) && dealer.links.some(link =>
    link.kind === 'nativeGet' && link.methodId === methodFor(dealer));
}

const unavailable = { outcome: 'unverified', partial: true };

// Race even a non-cooperative port. A delayed timer must never extend authority.
async function bounded(parent, deadline, run) {
  const controller = new AbortController();
  const signal = controller.signal;
  const stop = () => controller.abort();
  const remaining = deadline - performance.now();
  if (parent.aborted || remaining <= 0) throw Error('expired');
  parent.addEventListener('abort', stop, { once: true });
  const timer = setTimeout(stop, Math.ceil(remaining));
  try {
    const interrupted = new Promise((_, reject) =>
      signal.addEventListener('abort', () => reject(Error('cancelled')), { once: true }));
    const value = await Promise.race([interrupted, run(signal)]);
    if (signal.aborted || performance.now() >= deadline) throw Error('expired');
    return value;
  } finally {
    clearTimeout(timer);
    parent.removeEventListener('abort', stop);
    stop();
  }
}

export async function verifyDealer(dealer, criteria, gateway, parent, started) {
  let result = unavailable;
  await verifyDealers([dealer], criteria, gateway, parent, (_, value) => { result = value; }, started);
  return result;
}

// One challenge and one grant per submission. Publish each dealer as its own slots settle.
export async function verifyDealers(dealers, criteria, gateway, parent, publish, started = performance.now()) {
  const pending = new Set(dealers.filter(eligibleDealer));
  let masks;
  function finish(dealer, value) {
    if (pending.delete(dealer)) publish(dealer, value, masks?.has(dealer.dealerId));
  }
  try {
    if (!gateway || !pending.size || !canonical(criteria)) return;
    await run();
  } catch { /* Shared authorization failed or the search ended. */ }
  finally { for (const dealer of pending) finish(dealer, unavailable); }

  async function run() {
    const deadline = started + searchMs;
    const { plannerRevision } = gateway;
    const base = { apiVersion: 1, plannerRevision, criteria };
    async function request(signal, path, value) {
      signal.throwIfAborted();
      const envelope = { path, method: value ? 'POST' : 'GET', body: value ? JSON.stringify(value) : '' };
      const { status, body } = await gateway.send(envelope, signal);
      signal.throwIfAborted();
      if (status !== 200 || typeof body !== 'string' || body.length > 2048 || bytes(body) > 2048)
        throw Error('unavailable');
      const parsed = JSON.parse(body);
      // Successful v1 responses have one flat object and arrays of scalars or rows.
      if (!parsed || (body.match(/"(?:[^"\\]|\\.)*"\s*:?/g)?.filter(s => s.endsWith(':')).length ?? 0)
          !== Object.keys(parsed).length) throw Error('invalid-response');
      return parsed;
    }
    return await bounded(parent, deadline, async signal => {
      const caps = await request(signal, '/v1/capabilities');
      if (!exact(caps, ['release', 'apiVersion', 'plannerRevisions', 'suspended', 'dealers', 'start']) ||
          (gateway.release && caps.release !== gateway.release) || caps.suspended !== false || !handleToken(caps.start) || !identifier(caps.release) ||
          caps.apiVersion !== 1 || !Array.isArray(caps.plannerRevisions) ||
          caps.plannerRevisions.length > 2 || new Set(caps.plannerRevisions).size !== caps.plannerRevisions.length ||
          !caps.plannerRevisions.every(identifier) || !caps.plannerRevisions.includes(plannerRevision)) return;
      masks = advertised(caps.dealers);
      if (!masks) return;
      // A filter supported elsewhere must not expand Reece’s grant.
      const excludeReece = (highGradeSearch(criteria) || superworldSearch(criteria) || daleSearch(criteria)) && !reecesScope(criteria);
      for (const dealer of pending) {
        if ((excludeReece && dealer.dealerId === 'reeces-rare-comics') || !(masks.get(dealer.dealerId) & 1) ||
            (dealer.dealerId === daleId && (!daleSearch(criteria) || dealer.links.length !== 1)) ||
            (dealer.dealerId === superworldId && (!superworldSearch(criteria) || dealer.links.length !== 1)) ||
            (dealer.dealerId === highGradeId && (!highGradeSearch(criteria) || dealer.links.length !== 1))) finish(dealer, unavailable);
      }
      const selected = [...pending];
      if (!selected.length) return;
      if (performance.now() >= deadline) return unavailable;
      const challenge = await gateway.challenge(caps.start, signal);
      if (performance.now() >= deadline || !token(challenge, 2048)) return unavailable;
      const issue = { ...base, start: caps.start, dealerIds: selected.map(d => d.dealerId), challenge };
      const sent = performance.now();
      const authorization = await request(signal, '/v1/authorize', issue);
      const rows = await decodeScope(selected, issue, authorization, caps.dealers);
      if (!rows) return;
      const expiry = Math.min(deadline, sent + authorization.remainingMs);
      const queue = [];
      rows.forEach((expected, index) => {
        const dealer = selected[index];
        if (!expected.some(Boolean) || expected.some((slot, i) => slot &&
            (slot.method !== 'html' || dealer.links[i].methodId !== methodFor(dealer))))
          return finish(dealer, unavailable);
        const group = { dealer, expected, results: [], remaining: expected.filter(Boolean).length };
        expected.forEach((slot, linkIndex) => {
          if (slot) queue.push({ group, linkIndex });
        });
      });
      // Start the first link of each dealer before additional grader links.
      queue.sort((a, b) => a.linkIndex - b.linkIndex);
      async function worker() {
        while (!signal.aborted && queue.length && performance.now() < expiry) {
          const { group, linkIndex } = queue.shift();
          const { dealer, results, expected } = group;
          const { dealerId } = dealer;
          try {
            const limit = Math.min(expiry, performance.now() + verificationMs);
            const result = await bounded(signal, limit,
              async child => {
                const linkDigest = await digest(dealer.links[linkIndex].url);
                if (performance.now() >= limit) throw Error('expired');
                return request(child, '/v1/verify', { ...base, dealerId, linkIndex, linkDigest, grant: authorization.grant });
              });
            results.push(result);
          } catch { /* Missing slots stay unresolved. Never retry. */ }
          if (!--group.remaining) finish(dealer, aggregate(expected, results));
        }
      }
      await Promise.all([worker(), worker()]);
    });
  }
}
