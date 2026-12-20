import { exact, identifier } from './contracts.mjs';

export const safeguards = Object.freeze({ ipMinute: 20, ipHour: 120, globalDay: 5000, searchMs: 30000 });
export const verificationMs = 10000;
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
          'sessionMs'].includes(k) && Object.getOwnPropertyDescriptor(profile, k).enumerable &&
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
  const policy = configured ? JSON.stringify([environments, limits, grants, maxSessions, sessionMs]) : null;
  return Object.freeze({ limits, maxGrants: grants, environments, maxSessions, sessionMs, policy });
}
