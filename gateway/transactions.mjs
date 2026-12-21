// Reference store only. Serialize synchronous changes in request order. No I/O in a change.
// A committed domain denial may still advance time or spend a claim.
export function memoryStore({ fault = () => null } = {}) {
  let records = [new Map(), new Map()];
  let tail = Promise.resolve();

  function execute(change) {
    try {
      const mode = fault();
      if (mode === 'unavailable') return { status: 'unavailable' };
      if (Object.prototype.toString.call(change) !== '[object Function]') return { status: 'aborted' };
      const draft = structuredClone(records);
      const value = change(...draft);
      if (value && typeof value.then === 'function') {
        Promise.resolve(value).catch(() => {});
        return { status: 'aborted' };
      }
      if (mode === 'aborted') return { status: 'aborted' };
      // Neither the caller nor a retained draft can mutate committed data.
      const result = structuredClone(value);
      records = structuredClone(draft);
      if (mode === 'uncertain') return { status: 'uncertain' };
      return { status: 'committed', value: result };
    } catch {
      return { status: 'aborted' };
    }
  }

  return {
    transact(change) {
      const result = tail.then(() => execute(change));
      tail = result.then(() => undefined);
      return result;
    },
  };
}
