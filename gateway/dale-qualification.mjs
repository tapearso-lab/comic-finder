// DRC-16 is a private compatibility observation only. No public policy or inventory verdict.
import { normalizeCriteria } from '../js/criteria.mjs';
import { htmlLimits } from './configuration.mjs';
import { createGateway } from './core.mjs';
import { htmlTransport } from './html-transport.mjs';
import { exerciseLink } from './qualification.mjs';
import { restriction } from './restrictions.mjs';

const dealerId = 'dale-roberts-comics';
const nativeEndpoint = 'https://www.dalerobertscomics.com/advanced-search';
const nativeQuery = 'label=raw&title=batman&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99';
const endpoint = 'https://www.dalerobertscomics.com/search';
const query = 'q=batman&label=raw&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99';
const expected = endpoint + '?' + query;

// Inspect Location as inert data only. Never follow, persist or return its contents.
function redirect(location) {
  if (!location || location.length > 8192 || /[\s\\#]/.test(location)) return 'redirect-unknown';
  let target;
  try { target = new URL(location, expected); } catch { return 'redirect-unknown'; }
  if (target.username || target.password || target.origin !== new URL(endpoint).origin)
    return 'redirect-origin';
  if (target.search !== '?' + query) return target.pathname === '/search' ?
    'redirect-query' : 'redirect-path-query';
  if (target.href === expected) return 'redirect-loop';
  return target.href === endpoint + '/?' + query ? 'redirect-slash' : 'redirect-path';
}

// Provisional text markers only. No captured result HTML is available yet.
function markers(html) {
  if (!/<\/body>\s*<\/html>\s*$/i.test(html)) return 'incomplete';
  const body = html.split(/<body\b[^>]*>/i);
  if (body.length !== 2) return 'unsupported';
  const region = body[1].replace(/<!--[\s\S]*?(?:-->|$)|<(script|style|template|noscript)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, ' ');
  if (!/<\/body>\s*<\/html>\s*$/i.test(region)) return 'incomplete';
  const visible = region.replace(/<[^<>]*>/g, ' ').replace(/\s+/g, ' ');
  if (!/\bsearch results\b/i.test(visible)) return 'unsupported';
  const empty = /\b(?:no (?:books|results|matches) (?:found|match)|0 (?:books|results) found)\b/i.test(visible);
  const listing = /\bbatman\s*#\s*\d+\b/i.test(visible) && /\$\d+\.\d\d\b/.test(visible);
  if (empty && !listing && !/\b[1-9]\d* (?:books|results|matches)\b|\$\d|#\s*\d/i.test(visible)) return 'empty-marker';
  if (listing && !empty) return 'listing-marker';
  // A keyword echo alone says nothing about title matching or the other filters.
  if (!empty && /<h([1-6])\b[^>]*>\s*Search Results for\s+(["']?)batman\2\s*<\/h\1>/i.test(region))
    return 'keyword-marker';
  return 'unsupported';
}

export async function qualifyDale({ planner, authority, signal, request }, challenge) {
  const { criteria } = normalizeCriteria({ title: 'batman', certification: 'raw', gradeMode: 'range',
    gradeMin: '4.0', gradeMax: '5.0', priceMin: '129.99', priceMax: '149.99' });
  // C2 observed one exact mapping. Recheck the native source on every private plan.
  const candidate = { revision: planner.revision, plan(input) {
    const { dealers } = planner.plan(input);
    const dale = dealers.find(d => d.dealerId === dealerId);
    const links = dale?.links;
    if (links?.length !== 1 || links[0].url !== nativeEndpoint + '?' + nativeQuery ||
        links[0].kind !== 'nativeGet' || links[0].methodId !== 'advanced') throw Error('invalid-route');
    return { dealers: dealers.map(d => d === dale ? { ...d, links: [{ ...links[0], url: expected }] } : d) };
  } };
  const [link] = candidate.plan(criteria).dealers.find(d => d.dealerId === dealerId).links;
  const parameters = Object.fromEntries([...new URLSearchParams(query)].map(([name, fixed]) =>
    [name, { accept: value => value === fixed }]));
  let observation = 'not-sent';
  const policy = { dealerId, method: 'html', methodId: 'advanced', generation: 1,
    endpoint, authorized: true, qualified: true, parameters, limits: { ...htmlLimits, search: 1 },
    classify(html) {
      observation = markers(html);
      return null;
    } };
  const transport = htmlTransport(link, endpoint, signal, async (url, init) => {
    observation = 'transport-failure';
    const response = await request(url, init);
    if ([301, 302, 303, 307, 308].includes(response.status))
      observation = redirect(response.headers.get('location'));
    else observation = response.status === 200 ? 'incomplete' : 'http-failure';
    return response;
  }, true);
  const handle = createGateway({ release: 'drc16', planners: [candidate], policies: [policy], authority,
    async sendOnce(input) {
      const response = await transport(input);
      if (restriction(response)) observation = 'restricted';
      return response;
    } });
  const result = await exerciseLink(candidate, criteria, dealerId, handle, challenge);
  if (observation !== 'restricted' && (result.reason === 'timeout' || signal.aborted)) return { observation: 'timeout' };
  return { observation };
}
