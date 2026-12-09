const levels = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3, OFF: 4 };
const consoleMethods = { DEBUG: 'debug', INFO: 'info', WARN: 'warn', ERROR: 'error' };
const events = new Map([
  ['app.ready', ['INFO', 'app', 'Application ready.']],
  ['metadata.ready', ['INFO', 'metadata', 'Dealer directory validated.']],
  ['metadata.failed', ['ERROR', 'metadata', 'Dealer directory could not be initialized.']],
  ['search.started', ['DEBUG', 'search', 'Planning search.']],
  ['search.completed', ['INFO', 'search', 'Search planning completed.']],
  ['adapter.planned', ['DEBUG', 'adapter', 'Dealer search plan prepared.']],
  ['adapter.configuration', ['WARN', 'adapter', 'Dealer configuration unavailable or invalid.']],
  ['adapter.failed', ['ERROR', 'adapter', 'Dealer adapter did not produce a valid result.']],
  ['adapter.invalid-url', ['ERROR', 'adapter', 'Dealer adapter produced an unsafe destination.']],
  ['clipboard.unavailable', ['WARN', 'clipboard', 'Clipboard unavailable. Manual copying offered.']],
]);
const dealerIds = new Set(['reeces-rare-comics', 'dale-roberts-comics', 'high-grade-comics', 'qualitycomix', 'superworld-comics', 'mycomicshop', 'comicconnect', 'comiclink']);
const contextFields = new Map([
  ['hasTitle', value => typeof value === 'boolean'],
  ['hasIssue', value => typeof value === 'boolean'],
  ['hasMinimumPrice', value => typeof value === 'boolean'],
  ['hasMaximumPrice', value => typeof value === 'boolean'],
  ['gradeMode', value => ['any', 'exact', 'min', 'max', 'range'].includes(value)],
  ['companyCount', value => Number.isSafeInteger(value) && value >= 0 && value <= 20],
  ['linkCount', value => Number.isSafeInteger(value) && value >= 0 && value <= 20],
  ['omittedCompanyCount', value => Number.isSafeInteger(value) && value >= 0 && value <= 20],
  ['dealerCount', value => Number.isSafeInteger(value) && value >= 0 && value <= 100],
]);

function consoleSink(event) {
  globalThis.console?.[consoleMethods[event.severity]]?.(
    `[Comic Finder] ${event.code} ${event.message}`, event,
  );
}

export function createLogger({ level = 'WARN', sink = consoleSink, clock = () => new Date() } = {}) {
  const capacity = 100;
  const history = [];
  let threshold = levels.WARN;
  let sequence = 0;
  const setLevel = next => {
    if (Object.hasOwn(levels, next)) threshold = levels[next];
  };
  setLevel(level);

  return {
    setLevel,
    nextSearchId: () => ++sequence,
    entries: () => [...history],
    clear: () => { history.length = 0; },
    emit(code, details = {}) {
      try {
        const { dealerId, searchId, context } = details;
        const definition = events.get(code);
        if (!definition) return;
        const [severity, component, message] = definition;
        if (levels[severity] < threshold) return;
        const facts = {};
        for (const [key, valid] of contextFields) {
          const value = context?.[key];
          if (valid(value)) facts[key] = value;
        }
        const event = Object.freeze({
          timestamp: clock().toISOString(), severity, component, code, message,
          ...(dealerIds.has(dealerId) ? { dealerId } : {}),
          ...(Number.isSafeInteger(searchId) && searchId > 0 ? { searchId } : {}),
          context: Object.freeze(facts),
        });
        if (history.length === capacity) history.shift();
        history.push(event);
        sink(event);
      } catch {
        // Diagnostics should never prevent application work, including with a broken sink.
      }
    },
  };
}

export const logger = createLogger();
