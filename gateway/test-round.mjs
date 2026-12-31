import { qualifyDale } from './dale-qualification.mjs';
import { permitted } from './browser.mjs';
import { configuration, dimensions, safeguards, validBounds, verificationMs } from './configuration.mjs';
import { createAdmission } from './admission.mjs';
import { precharge } from './quotas.mjs';
import { digest, exact, parseRequest } from './contracts.mjs';
import { sqliteStore } from './sqlite.mjs';
import { exercise } from './qualification.mjs';
import { qualificationGateway, reecesGateway } from './reeces.mjs';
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

const qualification = { environments: ['test'], maxRows: 64, maxGrants: 20, cleanupBatch: 32,
  http: { delayMs: 1000, search: 1, day: 20 } };

const beta = { ...qualification, http: { ...qualification.http, day: 500 } };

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

export function round(...args) {
  return compose(...args).operator;
}

export function compose(db, getPlanner, install, request, reconciledUsage, validateBrowser, deployment) {
  const challenges = new Set();
  let busy = false;
  // Select only a known fingerprint. SQLite validates the full policy again at wake.
  let profile = qualification;
  if (!install && deployment?.stage === 'BETA') {
    const [row] = db.exec("SELECT body FROM authority WHERE k='control'");
    if (JSON.parse(row.body).policy === configuration(beta).policy) profile = beta;
  }
  const monitoringOnly = deployment?.stage === 'BETA';
  const store = sqliteStore(db, profile, install);
  const protect = (purpose, data) => digest(JSON.stringify([purpose, data]));
  const service = createAdmission({ profile, store, monitoringOnly, now: Date.now, protect,
    validate: ({ challenge }) => ({ valid: challenges.delete(challenge) }) });
  const authority = service.authorityFor({ environment: 'test', clientId: 'q'.repeat(43) });
  const ports = { stage: 'TEST', authority };
  async function operator(command, from, until, token, cutoff) {
    if (command === 'install' && !deployment) return service.install(bounds(from, until));
    if (command === 'rollover') {
      if (monitoringOnly) return { reason: 'denied' };
      const seed = reconciledBounds(reconciledUsage, deployment?.from ?? from, deployment?.until ?? until);
      return seed ? service.rollover(seed, true) : { reason: 'denied' };
    }
    if (command === 'stop') return service.suspend(true);
    const control = /^(status|hold|resume|reconcile)-(high-grade|superworld|dale-roberts)$/.exec(command);
    const dealer = control ? control[2] + '-comics' : 'reeces-rare-comics';
    // A single operator window, shorter than the challenge replay horizon.
    const closes = Math.min(until, from + 240000);
    if (command === 'limit-500' || command === 'limit-20') {
      const next = command === 'limit-500' ? beta : qualification;
      if (deployment?.stage !== 'BETA' || profile === next || Date.now() >= closes)
        return { reason: 'denied' };
      return service.replaceLimits(next.http);
    }
    if (command === 'status' || control?.[1] === 'status') return service.status(dealer);
    if (command === 'hold-reeces' || control?.[1] === 'hold') return service.suspendDealer(dealer, true);
    if (command === 'inspect') return service.inspect();
    if (command === 'cleanup') return service.cleanup();
    if (command === 'resume-reeces' || command === 'reconcile-reeces' || control) {
      if (Date.now() >= closes) return { reason: 'expired' };
      return command === 'resume-reeces' || control?.[1] === 'resume' ? service.suspendDealer(dealer, false) : service.reconcileDealer(dealer);
    }
    if (command === 'open') return Date.now() < closes ? service.suspend(false) : { reason: 'expired' };
    if (command === 'reject') {
      const handle = qualificationGateway({ ...ports, planner: await getPlanner(), criteria: normalizeCriteria(searches[0]).criteria,
        request: () => { throw Error('closed'); } });
      const rejected = await handle({ method: 'POST', path: '/v1/verify', body: '{' });
      return { rejected: rejected.status };
    }
    if (busy) throw Error('busy');
    const drc16 = command === 'case-drc16';
    if (drc16) {
      if (!monitoringOnly || !validateBrowser || deployment.drc16Window !== String(from) ||
          !Number.isSafeInteger(from) || Date.now() < from || !/^[a-f0-9]{64}$/.test(token)) throw Error('restricted');
    } else {
      if (validateBrowser) throw Error('restricted');
      if (!/^case[0-8]$/.test(command)) throw Error('command');
    }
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
      const fixed = { ...ports, planner: await getPlanner(), signal: AbortSignal.timeout(deadline - Date.now()),
        request(url, init) {
          if (sends || Date.now() >= deadline) throw Error('closed');
          sends++;
          return request(url, init).then(response => {
            status = response.status;
            return response;
          });
        } };
      const result = drc16 ? await qualifyDale(fixed, challenge) : await exercise(index, fixed, challenge, index === 0);
      return { ...result, sends, status };
    } finally { busy = false; challenges.delete(challenge); }
  }

  // Both browser deployments share the writer, policy fingerprint, quotas and clock
  // domain. Only the earlier single-attempt qualification uses the extra SQLite gate.
  async function handle(envelope, clientId, cutoff, from) {
    if (!validateBrowser || !permitted(envelope, Boolean(deployment), deployment?.highGrade, deployment?.superworld, deployment?.dale) ||
        !Number.isSafeInteger(cutoff) || cutoff <= Date.now()) throw Error('restricted');
    const received = cutoff - verificationMs;
    if (!deployment) {
      cutoff = advanceBrowser(db, from, envelope.path, cutoff, Date.now());
      await db.sync();
    }
    const signal = AbortSignal.timeout(cutoff - Date.now());
    const planner = await getPlanner();
    // The retained schema calls its sole accounting realm "test". Domain-separate
    // live environments without changing or resetting the existing quota ledger.
    const admission = createAdmission({ profile, store, monitoringOnly, now: Date.now,
      protect: (purpose, data) => protect(purpose, purpose === 'environment' && deployment ?
        [deployment.stage, data] : data),
      validate(input) {
        if (Date.now() >= cutoff) throw Error('expired');
        return validateBrowser({ ...input, signal: AbortSignal.any([signal, input.signal]) });
      } });
    const scoped = admission.authorityFor({ environment: 'test', received, period: deployment?.from,
      clientId: deployment ? clientId : 'q'.repeat(43) });
    const handle = reecesGateway({ planner, criteria: parseRequest(envelope).criteria, authority: scoped, signal,
      highGrade: deployment?.highGrade, superworld: deployment?.superworld, dale: deployment?.dale,
      request(url, init) {
        if (Date.now() >= cutoff) throw Error('expired');
        return request(url, init);
      } });
    if (Date.now() >= cutoff) throw Error('expired');
    const result = await handle(envelope);
    if (Date.now() >= cutoff) throw Error('expired');
    return result;
  }
  return { operator, handle };
}

// D58–60. The object sample occurred after Worker ingress. Charging the whole
// Worker interval against that sample can shorten the budget, never restart it.
export function caseDeadline(anchor, elapsed, observed, closes, budget = 10000) {
  if (![anchor, elapsed, observed, closes, budget].every(Number.isSafeInteger) ||
      budget > 10000 || anchor <= 0 || elapsed < 0 || observed < anchor) return { reason: 'clock' };
  const deadline = Math.min(anchor + (budget - elapsed), closes);
  return deadline > observed ? { deadline } : { reason: 'expired' };
}

// Persist a single ordered attempt before I/O. The first sampled deadline already
// subtracts Worker transit, so extending by only the difference preserves that charge.
export function advanceBrowser(db, from, path, cutoff, now) {
  const step = ['/v1/capabilities', '/v1/authorize', '/v1/verify'].indexOf(path);
  return db.atomic(() => {
    db.exec('CREATE TABLE IF NOT EXISTS browser_attempt (id INTEGER PRIMARY KEY CHECK(id=1), opened INTEGER NOT NULL, step INTEGER NOT NULL, expires INTEGER NOT NULL)');
    const [prior] = db.exec('SELECT opened, step, expires FROM browser_attempt WHERE id=1');
    if (step < 0 || (step === 0 ? prior && prior.opened >= from :
        prior?.opened !== from || prior.step !== step - 1)) throw Error('spent');
    const expires = step ? prior.expires : cutoff + safeguards.searchMs - verificationMs;
    if (!Number.isSafeInteger(expires) || now >= Math.min(expires, cutoff)) throw Error('expired');
    db.exec('INSERT OR REPLACE INTO browser_attempt VALUES (1, ?, ?, ?)', from, step, expires);
    return Math.min(expires, cutoff);
  });
}
