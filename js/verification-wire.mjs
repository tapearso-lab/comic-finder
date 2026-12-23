import { normalizeCriteria } from './criteria.mjs';

const utf8 = new TextEncoder();
export const bytes = text => utf8.encode(text).length;
export const identifier = value => typeof value === 'string' && /^[a-zA-Z0-9._-]{1,64}$/.test(value);
export const fields = Object.freeze(Object.keys(normalizeCriteria({}).criteria));
export const exact = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
  Object.getPrototypeOf(obj) === Object.prototype && Reflect.ownKeys(obj).length === keys.length &&
  keys.every(key => {
    const field = Object.getOwnPropertyDescriptor(obj, key);
    return field?.enumerable && Object.hasOwn(field, 'value');
  });
export const token = (value, max) => typeof value === 'string' && value.length <= max && /^[!-~]+$/.test(value);

export async function hash(data) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', data));
}

export async function digest(text) {
  return Array.from(await hash(utf8.encode(text)), n => n.toString(16).padStart(2, '0')).join('');
}

export function canonical(input) {
  if (!exact(input, fields) || bytes(JSON.stringify(input)) > 2048 ||
      typeof input.includeForeign !== 'boolean' || !Array.isArray(input.companies) ||
      input.companies.length > 5 || !input.companies.every(v => typeof v === 'string')) return;
  for (const key of fields) {
    if (key === 'companies' || key === 'includeForeign') continue;
    const value = input[key];
    if (value === null && ['gradeMin', 'gradeMax', 'priceMin', 'priceMax'].includes(key)) continue;
    if (typeof value !== 'string' || !value.isWellFormed() || bytes(value) > (key === 'title' ? 512 : 64)) return;
  }
  const { criteria } = normalizeCriteria(input);
  if (!criteria || !fields.every(key => JSON.stringify(criteria[key]) === JSON.stringify(input[key]))) return;
  if (criteria.title || criteria.issue || criteria.certification !== 'any' || criteria.gradeMode !== 'any' ||
      criteria.priceMin !== null || criteria.priceMax !== null || !criteria.includeForeign) return criteria;
}

export const maxDealers = 12;
export const handleToken = value => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);

export const searchMs = 30000;
export const verificationMs = 10000;

export async function identity({ plannerRevision, criteria }, id, index, link, method) {
  const normalized = canonical(criteria);
  if (!normalized) throw new Error('invalid-criteria');
  const linkDigest = await digest(link.url);
  const binding = await digest(JSON.stringify([1, plannerRevision, normalized, id, index, linkDigest, method]));
  return { binding, linkDigest };
}

export function linksFor(dealers, id) {
  const matches = dealers.filter(d => d.dealerId === id);
  if (matches.length > 1) throw new Error('ambiguous-plan');
  return matches[0]?.links;
}

// Dealer masks are necessary for decoding but never authorize individual links.
export function advertised(rows) {
  if (!Array.isArray(rows) || rows.length > maxDealers) return;
  const masks = new Map();
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 3) return;
    const [id, configured, available] = row;
    if (!identifier(id) || masks.has(id) || ![1, 2, 3].includes(configured) ||
        ![0, 1, 2, 3].includes(available) || (available & configured) !== available) return;
    masks.set(id, available);
  }
  return masks;
}

// Rebuild expected identities locally. Null slots keep excluded links unresolved.
export async function decodeScope(dealers, request, response, rows) {
  const masks = advertised(rows);
  if (!masks || !canonical(request.criteria) || !exact(response, ['grant', 'remainingMs', 'scope'])) return;
  const { grant, remainingMs, scope } = response ?? {};
  if (!Array.isArray(scope) || scope.length !== request.dealerIds.length) return;
  let count = 0;
  const expected = [];
  for (const [n, id] of request.dealerIds.entries()) {
    const links = linksFor(dealers, id);
    const row = scope[n];
    if (!links?.length) {
      if (row !== (links ? '-' : '!')) return;
      expected.push([]);
      continue;
    }
    const length = Math.min(64, links.length);
    if (typeof row !== 'string' || row.length !== length + Number(links.length > 64) ||
        row.endsWith('+') !== (links.length > 64)) return;
    const slots = Array(links.length).fill(null);
    for (let i = 0; i < length; i++) {
      const code = row[i];
      if ('xpsq'.includes(code) || (code === 'b' && count === 64)) continue;
      if (!'ah'.includes(code) || ++count > 64 || links[i].kind !== 'nativeGet') return;
      if (!(masks.get(id) & (code === 'a' ? 2 : 1))) return;
      const method = code === 'a' ? 'api' : 'html';
      const { binding } = await identity(request, id, i, links[i], method);
      slots[i] = Object.freeze({ binding, method });
    }
    expected.push(slots);
  }
  if (count ? handleToken(grant) && Number.isInteger(remainingMs) && remainingMs > 0 && remainingMs <= searchMs
    : grant === null && remainingMs === 0) return expected;
}
