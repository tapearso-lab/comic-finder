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
