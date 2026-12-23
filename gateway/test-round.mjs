import { dimensions, validBounds } from './configuration.mjs';
import { createAdmission } from './admission.mjs';
import { precharge } from './quotas.mjs';
import { digest, exact } from './contracts.mjs';
import { sqliteStore } from './sqlite.mjs';
import { exercise } from './qualification.mjs';
import { qualificationGateway } from './reeces.mjs';
import { normalizeCriteria } from '../js/criteria.mjs';
import { searches } from './reeces-cases.mjs';

// OP11–17 private TEST only. Operational allowances are deliberately below Free limits.
// CPU in microseconds, duration in GB-s. Include management and delayed usage margins.
const budgets = {
  requests: [100000, 65, 4], invocations: [100000, 0, 4], cpu: [10000000, 0, 50000],
  duration: [13000, 0, 10], reads: [5000000, 0, 5000], writes: [100000, 0, 500],
  storage: [1000000000, 0, 1000000], monitoring: [10000, 0, 10],
};
function bounds(from, until) {
  const resources = Object.fromEntries(dimensions.map(k => {
    const [allowance, opening, cost] = budgets[k];
    return [k, { allowance, opening, cost, external: allowance / 10, margin: allowance / 10, carry: 0 }];
  }));
  return { from, until, visibleUntil: until, resources, invocation: {
    cpu: { maximum: 10000, cost: 10000 }, memory: { maximum: 128, cost: 128 },
    subrequests: { maximum: 50, cost: 4 },
  } };
}

const profile = { environments: ['test'], maxRows: 64, maxGrants: 20, cleanupBatch: 32,
  http: { delayMs: 1000, search: 1, day: 20 } };

// Only a reviewed deployment binding can supply the reconciliation. No request data.
function reconciledBounds(raw, from, until) {
  let usage;
  try { usage = JSON.parse(raw); } catch { return; }
  if (!exact(usage, ['from', 'until', 'opening', 'carry']) ||
      usage.from !== from || usage.until !== until ||
      Math.floor(from / 86400000) !== Math.floor((until - 1) / 86400000) ||
      !exact(usage.opening, dimensions) || !exact(usage.carry, dimensions) || !usage.opening.storage) return;
  const seed = bounds(from, until);
  for (const k of dimensions) {
    seed.resources[k].opening = usage.opening[k];
    seed.resources[k].carry = usage.carry[k];
  }
  if (!validBounds(seed)) return;
  // Check the first projected charge without changing the durable ledger.
  const preview = new Map([['resource', { bounds: seed, envelopes: 0, stopped: false }]]);
  if (precharge(preview, Date.now()).warning === false) return seed;
}

export function round(db, getPlanner, install, request, reconciledUsage) {
  const challenges = new Set();
  let busy = false;
  const service = createAdmission({ profile, store: sqliteStore(db, profile, install), now: Date.now,
    protect: (purpose, data) => digest(JSON.stringify([purpose, data])),
    validate: ({ challenge }) => ({ valid: challenges.delete(challenge) }) });
  const authority = service.authorityFor({ environment: 'test', clientId: 'q'.repeat(43) });
  const ports = { stage: 'TEST', authority };
  return async (command, from, until, token, cutoff) => {
    if (command === 'install') return service.install(bounds(from, until));
    if (command === 'rollover') {
      const seed = reconciledBounds(reconciledUsage, from, until);
      return seed ? service.rollover(seed, true) : { reason: 'denied' };
    }
    if (command === 'stop') return service.suspend(true);
    if (command === 'inspect') return service.inspect();
    if (command === 'cleanup') return service.cleanup();
    // A single operator window, shorter than the challenge replay horizon.
    const closes = Math.min(until, from + 240000);
    if (command === 'open') return Date.now() < closes ? service.suspend(false) : { reason: 'expired' };
    if (command === 'reject') {
      const handle = qualificationGateway({ ...ports, planner: await getPlanner(), criteria: normalizeCriteria(searches[0]).criteria,
        request: () => { throw Error('closed'); } });
      const rejected = await handle({ method: 'POST', path: '/v1/verify', body: '{' });
      return { rejected: rejected.status };
    }
    if (busy) throw Error('busy');
    if (!/^case[0-8]$/.test(command)) throw Error('command');
    const index = Number(command.at(-1));
    const challenge = await digest(JSON.stringify([token, command, from]));
    if (busy) throw Error('busy');
    if (!Number.isSafeInteger(cutoff)) throw Error('deadline');
    const deadline = Math.min(cutoff, closes);
    if (deadline <= Date.now()) throw Error('expired');
    let sends = 0, status = 0;
    busy = true;
    challenges.add(challenge);
    try {
      const result = await exercise(index, { ...ports, planner: await getPlanner(), signal: AbortSignal.timeout(deadline - Date.now()),
        request(url, init) {
          if (sends || Date.now() >= deadline) throw Error('closed');
          sends++;
          return request(url, init).then(response => {
            status = response.status;
            return response;
          });
        } }, challenge, index === 0);
      return { ...result, sends, status };
    } finally { busy = false; challenges.delete(challenge); }
  };
}

// D58–60. The object sample occurred after Worker ingress. Charging the whole
// Worker interval against that sample can shorten the budget, never restart it.
export function caseDeadline(anchor, elapsed, observed, closes, budget = 10000) {
  if (![anchor, elapsed, observed, closes, budget].every(Number.isSafeInteger) ||
      budget > 10000 || anchor <= 0 || elapsed < 0 || observed < anchor) return { reason: 'clock' };
  const deadline = Math.min(anchor + (budget - elapsed), closes);
  return deadline > observed ? { deadline } : { reason: 'expired' };
}
