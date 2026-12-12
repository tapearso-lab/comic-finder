// Version 1 deterministic plaintext/routing fixtures. Ciphertext and keys always use native randomness.
export const vault = { namespace: '/synthetic', generation: 1 };
export const password = 'Synthetic #081A fixture password';
export const timestamp = '2026-12-11T18:00:00.000Z';

export function fixture(store, ordinal = 1, realistic = false) {
  const id = ordinal.toString(16).padStart(32, '0');
  const base = { schemaVersion: 1, id };
  const routing = { ...base, store, timestamp, parentId: null, severity: null };
  if (store === 'searchActivity') {
    const results = realistic ? Array.from({ length: 12 }, (_, i) => ({
      dealerId: `synthetic-${i}`, methodId: 'example', linkKey: i.toString(16).padStart(32, '0'),
      disposition: 'planned', applied: ['grade', 'title'], omitted: ['edition'],
      disclosures: ['example.note'], url: 'https://example.invalid/search?q=SYNTHETIC-SECRET',
    })) : [];
    return { routing, payload: { ...base, submittedAt: timestamp, state: 'planned',
      criteria: { title: 'SYNTHETIC-SECRET', issue: '2', graders: ['CGC'], gradeMode: 'exact' },
      generationMs: 2, validationCodes: [], results } };
  }
  if (store === 'searchActions') {
    routing.parentId = '00000000000000000000000000000001';
    return { routing, payload: { ...base, parentId: routing.parentId, timestamp,
      linkKey: id, type: 'copySucceeded' } };
  }
  routing.severity = 'INFO';
  return { routing, payload: { ...base, occurredAt: timestamp, severity: routing.severity,
    component: 'synthetic', code: 'synthetic.completed', release: 'example',
    facts: realistic ? { stage: 'validation', durationMs: 2, dealerCount: 12 } : {} } };
}
