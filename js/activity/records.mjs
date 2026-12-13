const VERSION = 1;
const limits = { searchActivity: 25600, searchActions: 1024, diagnostics: 2048 };
const severities = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
const recordId = value => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
const timestamp = value => typeof value === 'string' &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const own = (object, key) => Object.hasOwn(object, key);

function requireValid(valid) {
  if (!valid) throw new Error('Invalid activity cryptographic data.');
}

function exact(object, fields) {
  return object && Object.getPrototypeOf(object) === Object.prototype &&
    Object.keys(object).length === fields.length && fields.every(field => own(object, field));
}

export function validateRouting(m, minimumSize = 0) {
  requireValid(exact(m, ['schemaVersion', 'store', 'id', 'parentId', 'timestamp', 'severity', 'size']) &&
    m.schemaVersion === VERSION && typeof m.store === 'string' && own(limits, m.store) &&
    recordId(m.id) && timestamp(m.timestamp) &&
    (m.store === 'searchActions' ? recordId(m.parentId) : m.parentId === null) &&
    (m.store === 'diagnostics' ? severities.includes(m.severity) : m.severity === null) &&
    Number.isSafeInteger(m.size) && m.size <= limits[m.store] && m.size > minimumSize);
}

function hasFields(record, required, optional = []) {
  return required.every(key => own(record, key)) &&
    Object.keys(record).every(key => required.includes(key) || optional.includes(key));
}

export function validatePayload(m, p) {
  const object = p && Object.getPrototypeOf(p) === Object.prototype;
  requireValid(object && p.schemaVersion === VERSION && p.id === m.id);
  switch (m.store) {
    case 'searchActivity':
      requireValid(hasFields(p, ['schemaVersion', 'id', 'submittedAt', 'state', 'criteria',
        'validationCodes', 'results'], ['generationMs', 'correlationId']) &&
        p.submittedAt === m.timestamp &&
        (!own(p, 'generationMs') || (Number.isFinite(p.generationMs) && p.generationMs >= 0)) &&
        (!own(p, 'correlationId') || recordId(p.correlationId)) &&
        ['submitted', 'validationRejected', 'planned', 'planningFailed'].includes(p.state) &&
        p.criteria && Object.getPrototypeOf(p.criteria) === Object.prototype &&
        Array.isArray(p.results) && p.results.every(result => result &&
          Object.getPrototypeOf(result) === Object.prototype) && Array.isArray(p.validationCodes) &&
        p.validationCodes.every(code => typeof code === 'string'));
      break;
    case 'searchActions':
      requireValid(exact(p, ['schemaVersion', 'id', 'timestamp', 'parentId', 'linkKey', 'type']) &&
        p.timestamp === m.timestamp && p.parentId === m.parentId &&
        recordId(p.linkKey) && ['openInvoked', 'copySucceeded', 'manualCopyOffered'].includes(p.type));
      break;
    case 'diagnostics':
      requireValid(hasFields(p, ['schemaVersion', 'id', 'occurredAt', 'severity', 'component',
        'code', 'release', 'facts'], ['dealerId', 'correlationId']) &&
        (!own(p, 'dealerId') || typeof p.dealerId === 'string') &&
        (!own(p, 'correlationId') || recordId(p.correlationId)) && p.occurredAt === m.timestamp && p.severity === m.severity &&
        typeof p.code === 'string' && /^[a-z][a-z0-9.-]{1,95}$/.test(p.code) &&
        typeof p.component === 'string' && typeof p.release === 'string' &&
        p.facts && Object.getPrototypeOf(p.facts) === Object.prototype);
      break;
  }
}
