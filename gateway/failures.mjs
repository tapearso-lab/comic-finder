import { daleId } from '../js/reeces-scope.mjs';

// Only reviewed implementations may persist observations. Never persist caller objects.
const implementations = new Map([[daleId, 'dale-b6g-1']]);
const vocabulary = new Map();
function register(stage, category, reasons) {
  for (const reason of reasons.split(/\s+/)) vocabulary.set(reason, [stage, category]);
}
register('transport', 'delivery', 'request stream size-limit length timeout');
register('transport', 'encoding', 'content-encoding utf8 byte-count');
register('validation', 'response', 'status no-body range media-type restricted incomplete redirect body-type');
register('extraction', 'document', 'termination title-format markup search-form results sort articles');
register('extraction', 'reflection', 'title-query form-query certification grade-min grade-max price-min price-max other-select');
register('extraction', 'stock', 'notice-format notice-identity series-years series-heading shelf-structure shelf-order recommendation-count');
for (const group of ['recommendation', 'listing']) {
  for (const part of ['links', 'markup', 'image', 'identity', 'grade', 'price'])
    register('extraction', group, group + '-' + part);
}
register('classification', 'inventory', 'pagination inventory-count inventory-limit inventory-structure inventory-description inventory-incomplete');
register('classification', 'conflict', 'duplicate-id variant variant-ambiguous matching-stock stock-conflict empty-conflict');
register('classification', 'unsupported', 'scope rejected');
register('normalization', 'invalid', 'result');
register('internal', 'unexpected', 'internal recheck');

export function observationFor(dealer) {
  if (implementations.has(dealer)) return { reason: 'request' };
}

export function failureRecord(dealer, time, { reason, status, size }) {
  const implementation = implementations.get(dealer);
  const codes = vocabulary.get(reason);
  if (!implementation || !codes || !Number.isSafeInteger(time) || time < 0) return;
  const [stage, category] = codes;
  return [dealer, time, Number.isInteger(status) && status >= 100 && status <= 599 ? status : null,
    Number.isInteger(size) && size >= 0 && size <= 1048576 ? size : null, stage, category, reason, implementation];
}
