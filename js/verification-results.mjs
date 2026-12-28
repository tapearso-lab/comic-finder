import { exact, fields } from './verification-wire.mjs';

export function unknown(method, reason) {
  return { method, outcome: 'unverified', reason, fidelity: 'unknown', omitted: [],
    coverageComplete: false, count: null, countComplete: false };
}

// Only reviewed adapter facts cross this boundary. Never spread a dealer payload.
export function normalizeResult(method, facts, supersetQualified = false) {
  const { evidence, fidelity, omitted, count = null, countComplete = false } = facts ?? {};
  if (!['exact', 'broadened', 'partial'].includes(fidelity) ||
      !Array.isArray(omitted) || !omitted.every(key => fields.includes(key)) ||
      new Set(omitted).size !== omitted.length || (fidelity === 'exact' && omitted.length) ||
      typeof countComplete !== 'boolean' || (countComplete && count === null) ||
      (count !== null && (!Number.isSafeInteger(count) || count < 0)) ||
      !['positive', 'empty'].includes(evidence) ||
      (count !== null && (count === 0) !== (evidence === 'empty')))
    return unknown(method, 'ambiguous');
  const positive = evidence === 'positive';
  const complete = fidelity === 'exact' || (fidelity === 'broadened' && supersetQualified === true);
  const outcome = positive ? (fidelity === 'exact' ? 'exact-positive' : 'potential-positive')
    : complete ? 'confirmed-zero' : 'partial';
  return { method, fidelity, omitted, count, countComplete, coverageComplete: complete, outcome,
    reason: positive ? 'match' : complete ? 'explicit-empty' : 'incomplete-coverage' };
}

const failures = new Set(['ambiguous', 'destination', 'timeout', 'budget', 'quota', 'incomplete',
  'redirect', 'restricted-or-failed', 'unavailable']);
const resultKeys = ['binding', ...Object.keys(unknown('api', 'ambiguous'))];

function validSlot(slot) {
  return exact(slot, ['binding', 'method']) && typeof slot.binding === 'string' &&
    /^[a-f0-9]{64}$/.test(slot.binding) && ['api', 'html'].includes(slot.method);
}

// Validate the closed wire representation against the independently decoded slot.
// Superset proof stays on the server. A broad zero must carry its complete coverage flag.
export function validVerification(slot, result) {
  if (!validSlot(slot) || !exact(result, resultKeys) || result.binding !== slot.binding ||
      result.method !== slot.method || !Array.isArray(result.omitted)) return false;
  const { method, outcome, reason, fidelity, omitted, count, countComplete, coverageComplete } = result;
  if (outcome === 'unverified') return failures.has(reason) && fidelity === 'unknown' &&
    !omitted.length && count === null && countComplete === false && coverageComplete === false;
  const evidence = reason === 'match' ? 'positive' : 'empty';
  const normalized = normalizeResult(method, { evidence, fidelity, omitted, count, countComplete }, coverageComplete);
  return normalized.outcome !== 'unverified' && normalized.outcome === outcome &&
    normalized.reason === reason && normalized.coverageComplete === coverageComplete &&
    normalized.count === count && normalized.countComplete === countComplete;
}

// Expected identities come from one current dealer plan. Count each validated binding once. Listings may overlap.
export function aggregate(expected, results) {
  const unresolved = { outcome: 'unverified', partial: true };
  if (!Array.isArray(expected) || !Array.isArray(results)) return unresolved;
  const slots = new Map();
  for (const slot of expected) {
    if (slot === null) continue;
    if (!validSlot(slot) || slots.has(slot.binding)) return unresolved;
    slots.set(slot.binding, slot);
  }
  if (!slots.size) return unresolved;
  const seen = new Set();
  const matches = [];
  const counts = {};
  let completeZeros = 0;
  let partial = results.length !== expected.length;
  for (const result of results) {
    const slot = slots.get(result?.binding);
    if (!slot || seen.has(slot.binding)) return unresolved;
    seen.add(slot.binding);
    if (!validVerification(slot, result)) {
      partial = true;
      continue;
    }
    matches.push(result.outcome);
    if (result.count === 0 && result.countComplete) completeZeros++;
    if (result.count > 0) {
      const key = result.outcome === 'exact-positive' ? 'matching' : 'potential';
      counts[key] = (counts[key] ?? 0n) + BigInt(result.count);
    }
    if (!result.coverageComplete) partial = true;
  }
  for (const outcome of ['exact-positive', 'potential-positive']) {
    if (matches.includes(outcome)) {
      // Decimal strings keep combined counts precise even at the wire integer limit.
      return { outcome, partial, matching: counts.matching?.toString(), potential: counts.potential?.toString() };
    }
  }
  if (!partial) return { outcome: 'confirmed-zero', partial };
  // Every planned slot supplied a distinct, validated empty total. Filter fidelity stays partial.
  if (completeZeros === expected.length) return { outcome: 'partial', partial, dealerZero: true };
  return matches.some(value => ['confirmed-zero', 'partial'].includes(value))
    ? { outcome: 'partial', partial } : unresolved;
}
