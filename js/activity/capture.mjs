import { destination } from './destinations.mjs';
import { openActivity } from './storage.mjs';
import { knownDisclosure } from '../disclosures.mjs';
import { plannedDestination } from '../search.mjs';

const randomId = () => crypto.randomUUID().replaceAll('-', '');
const classifications = [
  [/^title/i, 'title'], [/issue/i, 'issue'], [/^foreign|^exclude foreign/i, 'foreign'],
  [/^minimum.*(?:price|bid)/i, 'priceMin'], [/^maximum.*(?:price|bid)/i, 'priceMax'],
  [/^(?:grade|minimum grade|maximum grade|raw grade)/i, 'grade'],
  [/price|bid/i, 'price'], [/compan|grader/i, 'companies'], [/raw|certifi|unslabbed|third-party/i, 'certification'],
  [/^in-stock/i, 'availability'], [/auction|buy it now/i, 'listingType'],
];

function codes(items = []) {
  return [...new Set(items.map(item => classifications.find(([pattern]) => pattern.test(item))?.[1] ?? 'other'))];
}

function project(result, bind, urls) {
  return result.dealers.flatMap(dealer => {
    const { dealerId, status } = dealer;
    if (!dealer.links.length) return [{ dealerId, disposition: status, omitted: codes(dealer.unenforced) }];
    return dealer.links.map(link => {
      const linkKey = randomId();
      bind(link, linkKey);
      const url = urls && destination(dealerId, link, plannedDestination(link, dealerId));
      return {
        dealerId, methodId: link.methodId, disposition: status, linkKey,
        companies: link.companies ?? [], observed: codes(link.observed),
        applied: codes(link.applied), incomplete: codes(link.incomplete),
        approximate: codes(link.approximate), omitted: codes(link.unenforced),
        disclosures: (link.disclosureCodes ?? []).filter(knownDisclosure),
        ...(url ? { url } : {}),
      };
    });
  });
}

export async function connect(log, open = openActivity) {
  const vault = await open(undefined, Date.now, code => log.emit(code));
  const links = new WeakMap();
  log.emit('storage.ready');
  return {
    vault, accepts: vault.accepts,
    diagnostic(event, correlationId) {
      if (!vault.accepts(event.severity)) return;
      const { timestamp: occurredAt, severity, component, code, dealerId, context: facts } = event;
      vault.enqueue('diagnostics', { occurredAt, severity, component, code, facts, release: 'beta-085',
        ...(dealerId ? { dealerId } : {}), ...(correlationId ? { correlationId } : {}) });
    },
    submission({ submittedAt, correlationId, state, criteria, errors, result, generationMs }) {
      const policy = vault.status();
      if (!correlationId) return;
      if (!policy.history) {
        for (const dealer of result?.dealers ?? []) {
          for (const link of dealer.links) links.set(link, { correlationId });
        }
        return;
      }
      const bindings = [];
      const results = result ? project(result, (link, key) => bindings.push([link, key]), policy.urls) : [];
      const record = vault.enqueue('searchActivity', { submittedAt, correlationId, state, criteria, results,
        validationCodes: Object.keys(errors ?? {}), ...(generationMs === undefined ? {} : { generationMs }) });
      if (record) {
        for (const [link, linkKey] of bindings) links.set(link, { parentId: record.id, linkKey, correlationId });
      }
    },
    action(link, type) {
      const binding = links.get(link);
      if (!binding) return;
      const { parentId, linkKey, correlationId } = binding;
      if (parentId) vault.enqueue('searchActions', { parentId, linkKey, type, timestamp: new Date().toISOString() });
      return correlationId;
    },
    close: vault.close,
  };
}
