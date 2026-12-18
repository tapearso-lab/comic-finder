import { fields } from './contracts.mjs';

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

// Expected identities come from one current dealer plan. Never sum overlapping populations.
export function aggregate(expected, results) {
  const keys = new Set(expected);
  const seen = new Set();
  const matches = [];
  const unresolved = { outcome: 'unverified', partial: true };
  if (!keys.size || keys.size !== expected.length) return unresolved;
  for (const result of results) {
    if (!keys.has(result.binding) || seen.has(result.binding)) return unresolved;
    seen.add(result.binding);
    matches.push(result.outcome);
  }
  const partial = seen.size !== keys.size || results.some(result =>
    result.coverageComplete !== true ||
    !['confirmed-zero', 'exact-positive', 'potential-positive'].includes(result.outcome));
  for (const outcome of ['exact-positive', 'potential-positive']) {
    if (matches.includes(outcome)) return { outcome, partial };
  }
  if (!partial) return { outcome: 'confirmed-zero', partial };
  return matches.some(value => ['confirmed-zero', 'partial'].includes(value))
    ? { outcome: 'partial', partial } : unresolved;
}
