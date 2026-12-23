// OP7. Only an upstream authority can spend the single exercise reservation.
// No default authority, automatic resume or remote transport.
export function reserveExercise(probe, spendOnce) {
  if (typeof probe !== 'function') throw new TypeError('missing transport');
  if (typeof spendOnce !== 'function') throw new TypeError('missing admission');
  let available = true;
  return async function run() {
    if (!available) throw new Error('reservation spent');
    available = false;
    // Charge the entire fixed batch before dispatch. No refunds on ambiguity.
    if (await spendOnce('087B-4A-OP', 12, 24) !== true) throw new Error('admission denied');
    for (let index = 0; index < 12; index++) {
      const result = await probe(index);
      if (result.status !== 204 || result.headers.get('Cache-Control') !== 'no-store' ||
          await result.text() !== '') throw new Error('qualification failed');
    }
  };
}

// HTTP-1B-M1. The operator precharges both calls before entry.
export async function rejectionPair(invoke, record) {
  const results = await Promise.allSettled([0, 1].map(async index => {
    const started = Date.now();
    const event = { command: 'reject', index, status: null };
    let valid = false;
    try {
      const response = await invoke(index);
      event.status = response.status;
      const value = await response.json();
      if (Number.isSafeInteger(value?.timing?.receiptDeltaMs)) event.receiptDeltaMs = value.timing.receiptDeltaMs;
      if (response.status === 503 && value?.reason === 'clock') event.reason = 'clock';
      if (response.status === 200 && value?.data?.rejected === 400) {
        event.rejected = 400;
        valid = true;
        for (const [key, limit] of [['reads', 50000], ['writes', 5000], ['bytes', 10000000]]) {
          const n = value[key];
          if (Number.isSafeInteger(n) && n >= 0 && n < limit) event[key] = n;
          else valid = false;
        }
      }
    } catch { /* No raw exception, payload or credentials in the ledger. */ }
    await record({ ...event, ms: Date.now() - started });
    return valid;
  }));
  if (results.some(r => r.status !== 'fulfilled' || !r.value)) throw Error('rejection-pair');
}
