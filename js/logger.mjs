const levels = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3, OFF: 4 };
const consoleMethods = { DEBUG: 'debug', INFO: 'info', WARN: 'warn', ERROR: 'error' };
const events = new Map([
  ['app.started', ['DEBUG', 'app', 'Application module started.']],
  ['app.exception', ['ERROR', 'app', 'Unhandled application failure.']],
  ['settings.ready', ['INFO', 'settings', 'Form defaults initialized.']],
  ['settings.failed', ['ERROR', 'settings', 'Form defaults unavailable.']],
  ['metadata.stage', ['DEBUG', 'metadata', 'Directory initialization stage completed.']],
  ['search.timing', ['DEBUG', 'search', 'Search generation measured.']],
  ['search.rejected', ['INFO', 'search', 'Submitted criteria rejected.']],
  ['search.failed', ['ERROR', 'search', 'Search planning failed.']],
  ['search.fallback', ['INFO', 'search', 'Broader search generated.']],
  ['clipboard.copied', ['INFO', 'clipboard', 'Destination copied.']],
  ['storage.ready', ['INFO', 'storage', 'Activity policy loaded.']],
  ['storage.recovered', ['WARN', 'storage', 'Activity quota recovered.']],
  ['storage.rotation', ['INFO', 'storage', 'Activity records rotated.']],
  ['storage.failed', ['ERROR', 'storage', 'Activity recording unavailable.']],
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
const dealerIds = new Set(['reeces-rare-comics', 'dale-roberts-comics', 'high-grade-comics', 'qualitycomix', 'superworld-comics', 'mycomicshop', 'comicconnect', 'comiclink',
  'worldwide-comics', 'heritage-auctions', 'hipcomic', 'wtc-comics']);
const stages = ['pin', 'fetch', 'response', 'integrity', 'body', 'parse', 'contract', 'validation'];
const fields = {
  'search.started': ['hasTitle', 'hasIssue', 'hasMinimumPrice', 'hasMaximumPrice', 'gradeMode', 'companyCount'],
  'adapter.planned': ['linkCount', 'omittedCompanyCount'],
  'search.completed': ['dealerCount'],
  'search.timing': ['durationMs'],
  'metadata.stage': ['stage', 'durationMs'],
  'metadata.failed': ['stage', 'errorClass'],
  'app.exception': ['errorClass'],
  'app.ready': ['durationMs'],
  'app.started': ['durationMs'],
};
const contextFields = new Map([
  ['stage', value => stages.includes(value)],
  ['durationMs', value => Number.isFinite(value) && value >= 0 && value <= 3600000],
  ['errorClass', value => ['exception', 'rejection', 'invalid', 'network-or-integrity'].includes(value)],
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
  let observer, accepts;
  let notifying = false;
  const setLevel = next => {
    if (Object.hasOwn(levels, next)) threshold = levels[next];
  };
  setLevel(level);

  return {
    setLevel,
    observe(callback, filter) { observer = callback; accepts = filter; },
    nextSearchId: () => ++sequence,
    entries: () => [...history],
    clear: () => { history.length = 0; },
    emit(code, details = {}) {
      try {
        const { dealerId, searchId, context } = details;
        const definition = events.get(code);
        if (!definition) return;
        const [severity, component, message] = definition;
        // Avoid building ignored events. A failing persistent filter must never
        // silence a console event that meets its independent threshold.
        if (levels[severity] < threshold && (!observer || (accepts && !accepts(severity)))) return;
        const facts = {};
        for (const key of fields[code] ?? []) {
          const valid = contextFields.get(key);
          const value = context?.[key];
          if (valid(value)) facts[key] = value;
        }
        const event = Object.freeze({
          timestamp: clock().toISOString(), severity, component, code, message,
          ...(dealerIds.has(dealerId) ? { dealerId } : {}),
          ...(Number.isSafeInteger(searchId) && searchId > 0 ? { searchId } : {}),
          context: Object.freeze(facts),
        });
        if (observer && !notifying && (!code.startsWith('storage.') || code === 'storage.ready')) {
          notifying = true;
          try { observer(event); } catch { /* Sink failures are isolated. */ }
          finally { notifying = false; }
        }
        if (levels[severity] < threshold) return;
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

let capture;
let pending = [];
let correlation;
const started = Date.now();

export function beginRecording() {
  logger.observe(event => {
    if (capture) return capture.diagnostic(event, correlation);
    if (!pending || pending.length >= 32 || correlation || Date.now() - started >= 300000) return;
    // Only fixed catalog messages and bounded ASCII facts can enter this buffer.
    if (JSON.stringify(event).length <= 512) pending.push(event);
  }, severity => capture ? capture.accepts(severity) : Boolean(pending));
  const seen = new WeakSet();
  function unexpected(event) {
    const reason = event.error ?? event.reason;
    if (reason && typeof reason === 'object') {
      if (seen.has(reason)) return;
      seen.add(reason);
    }
    logger.emit('app.exception', { context: {
      errorClass: event.type === 'error' ? 'exception' : 'rejection',
    } });
  }
  window.addEventListener('error', unexpected);
  window.addEventListener('unhandledrejection', unexpected);
  window.addEventListener('pagehide', () => { pending = null; });
  setTimeout(() => { pending = null; }, 300000);
  logger.emit('app.started', { context: { durationMs: performance.now() } });
}

export async function activateRecording() {
  try {
    const { connect } = await import('./activity/capture.mjs');
    capture = await connect(logger);
    if (pending && Date.now() - started < 300000) {
      for (const event of pending) capture.diagnostic(event);
    }
  } catch { logger.emit('storage.failed'); }
  finally { pending = null; }
}

export function beginSubmission() {
  try { correlation = crypto.randomUUID().replaceAll('-', ''); }
  catch { correlation = undefined; }
}

export function finishSubmission(data) {
  try { capture?.submission({ ...data, correlationId: correlation }); }
  catch { logger.emit('storage.failed'); }
  finally { correlation = undefined; }
}

export function recordAction(link, type) {
  try { correlation = capture?.action(link, type); }
  catch { logger.emit('storage.failed'); }
  if (type !== 'openInvoked') {
    logger.emit(type === 'copySucceeded' ? 'clipboard.copied' : 'clipboard.unavailable');
  }
  correlation = undefined;
}

export const activityVault = () => capture?.vault;
export const eventMessage = code => events.get(code)?.[2] ?? 'Unknown event';
