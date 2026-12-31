import { searchMs, verificationMs } from '../js/verification-wire.mjs';
import { exact, identifier } from './contracts.mjs';

export const safeguards = Object.freeze({ ipMinute: 20, ipHour: 120, globalDay: 5000, searchMs });
export { verificationMs } from '../js/verification-wire.mjs';
const defaults = Object.freeze({ windowMs: 60000, clientStarts: 20, globalStarts: 120,
  clientOpen: 5, globalOpen: 50, maxRows: 2048, cleanupBatch: 64, replayMs: 360000,
  validationMs: 10000 });
const names = Object.keys(defaults);
const positive = n => Number.isSafeInteger(n) && n > 0;
function invalid() { throw new Error('invalid-admission-configuration'); }

// Explicit profiles share a single accounting policy across their environment set.
// Preserve the original isolated fixture interface (including short synthetic replay windows).
export function configuration(profile, input, grants) {
  const configured = profile !== undefined;
  let environments = null, maxSessions = 0, sessionMs = 10800000;
  if (configured) {
    if (input !== undefined || grants !== undefined || !profile ||
        Object.getPrototypeOf(profile) !== Object.prototype ||
        !Reflect.ownKeys(profile).every(k => [...names, 'environments', 'maxGrants', 'maxSessions',
          'sessionMs', 'http'].includes(k) && Object.getOwnPropertyDescriptor(profile, k).enumerable &&
          Object.hasOwn(Object.getOwnPropertyDescriptor(profile, k), 'value'))) invalid();
    const p = { maxGrants: 128, maxSessions, sessionMs, ...profile };
    if (!Array.isArray(p.environments) || !p.environments.length ||
        ![...p.environments].every(identifier) || new Set(p.environments).size !== p.environments.length ||
        !Number.isSafeInteger(p.maxSessions) || p.maxSessions < 0 || p.maxSessions > 1024 ||
        !positive(p.sessionMs) || p.sessionMs > sessionMs) invalid();
    environments = Object.freeze([...p.environments].sort());
    ({ maxSessions, sessionMs, maxGrants: grants } = p);
    input = Object.fromEntries(names.map(k => [k, Object.hasOwn(p, k) ? p[k] : defaults[k]]));
    if (input.clientStarts > input.globalStarts || input.clientOpen > input.globalOpen ||
        input.clientOpen > input.clientStarts || input.globalOpen > input.globalStarts ||
        input.replayMs < defaults.replayMs || input.windowMs !== defaults.windowMs ||
        input.maxRows < 2 || grants === undefined) invalid();
  }
  if (grants !== undefined && (!positive(grants) || grants > 128)) invalid();
  if (!exact(input, names) || !names.every(k => positive(input[k]) &&
      (k === 'replayMs' || input[k] <= defaults[k])) || input.replayMs < safeguards.searchMs) invalid();
  if (input.maxRows + (grants ?? 0) + maxSessions + 1 > 3201) invalid();
  const limits = Object.freeze({ ...input });
  const http = configured && Object.hasOwn(profile, 'http') ? httpSettings(profile.http, maxSessions) : null;
  const policy = configured ? JSON.stringify([environments, limits, grants, maxSessions, sessionMs, http]) : null;
  return Object.freeze({ limits, maxGrants: grants, environments, maxSessions, sessionMs, policy, http });
}

export const dealers = Object.freeze(['reeces-rare-comics', 'high-grade-comics',
  'superworld-comics', 'dale-roberts-comics']);
export const htmlLimits = Object.freeze({ minute: 10, day: 500, search: 5 });
export const ceilings = Object.freeze({ ipMinute: safeguards.ipMinute, ipHour: safeguards.ipHour,
  globalDay: safeguards.globalDay, ...htmlLimits, delayMs: verificationMs });

function httpSettings(input, sessions) {
  if (sessions || !input || !exact(input, Object.keys(input)) ||
      !Object.keys(input).every(k => Object.hasOwn(ceilings, k)) || !positive(input.delayMs)) invalid();
  const settings = { ...ceilings, ...input };
  if (Object.entries(settings).some(([k, n]) => !positive(n) || n > ceilings[k]) ||
      settings.ipMinute > settings.ipHour || settings.ipHour > settings.globalDay ||
      settings.minute > settings.day || settings.search > settings.minute) invalid();
  return Object.freeze(settings);
}

export const dimensions = Object.freeze(['requests', 'invocations', 'cpu', 'duration',
  'reads', 'writes', 'storage', 'monitoring']);
export const warningPercent = 70, stopPercent = 80;

// Trusted upper bounds, not measurements. CPU is in microseconds.
export function validBounds(bounds) {
  return exact(bounds, ['from', 'until', 'visibleUntil', 'invocation', 'resources']) &&
    positive(bounds.visibleUntil) && bounds.visibleUntil > bounds.from && bounds.visibleUntil <= bounds.until &&
    exact(bounds.invocation, ['cpu', 'memory', 'subrequests']) &&
    ['cpu', 'memory', 'subrequests'].every(name => {
      const pair = bounds.invocation[name];
      return exact(pair, ['maximum', 'cost']) && positive(pair.maximum) &&
        positive(pair.cost) && pair.cost <= pair.maximum;
    }) && bounds.invocation.cpu.maximum <= 10000 && Number.isSafeInteger(bounds.from) &&
    bounds.from >= 0 && positive(bounds.until) && bounds.until > bounds.from &&
    exact(bounds.resources, dimensions) && dimensions.every(name => {
      const r = bounds.resources[name];
      return exact(r, ['allowance', 'opening', 'external', 'margin', 'cost', 'carry']) &&
        [r.allowance, r.margin, r.cost, r.external].every(positive) &&
        Number.isSafeInteger(r.opening) && r.opening >= 0 &&
        Number.isSafeInteger(r.carry) && r.carry >= 0 &&
        (name !== 'cpu' || r.cost >= bounds.invocation.cpu.cost);
    });
}

// Keep the ledger start as a deployment identity. Only TEST has a daily cutoff.
// Private commands always require a separate short-lived capability.
export function deployment(env) {
  if (env.GATEWAY_ORIGIN === undefined) return;
  return { stage: env.STAGE, drc16Window: env.DRC16_WINDOW, highGrade: env.HIGH_GRADE_HTTP === 'enabled',
    dale: env.DALE_ROBERTS_HTTP === 'enabled',
    superworld: env.SUPERWORLD_HTTP === 'enabled', from: Number(env.BUDGET_FROM_MS), until: Number(env.BUDGET_UNTIL_MS) };
}
export function windowFor(env, live) {
  const from = live ? live.from : Number(env.START_MS);
  const continuous = live?.stage === 'BETA' && env.STAGE === 'BETA' && env.GATEWAY_ORIGIN;
  const until = continuous ? Number.MAX_SAFE_INTEGER : live ? live.until : Number(env.END_MS);
  if (!(env.STAGE === 'TEST' || env.STAGE === 'BETA' && env.GATEWAY_ORIGIN) ||
      !Number.isSafeInteger(from) || !Number.isSafeInteger(until) || from < 0 || from >= until ||
      (live ? !continuous && Math.floor(from / 86400000) !== Math.floor((until - 1) / 86400000) : until - from > 900000))
    return {};
  return { from, until, closes: live ? until : Math.min(until, from + 240000) };
}
