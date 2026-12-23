import { searches, rawSearches } from './reeces-cases.mjs';
import { normalizeCriteria } from '../js/criteria.mjs';
import { createGateway } from './core.mjs';
import { htmlLimits } from './configuration.mjs';

const endpoint = 'https://reececomics.com/search';
const dealerId = 'reeces-rare-comics';

// The planner owns serialization. Bind this qualification policy to one reviewed link.
export function reecePolicy(link) {
  const query = new URL(link.url).searchParams;
  const names = ['title', 'issue_number', 'publisher', 'signature_series', 'page_quality',
    'condition_min', 'condition_max', 'price_min', 'price_max', 'since', 'pedigree'];
  const graders = query.getAll('grading_company[]');
  if (link.methodId !== 'advanced' || !link.url.startsWith(endpoint + '?') ||
      names.some(k => query.getAll(k).length !== 1) || query.size !== names.length + graders.length ||
      ['publisher', 'page_quality', 'since', 'pedigree'].some(k => query.get(k)) ||
      query.get('signature_series') !== '0' || new Set(graders).size !== graders.length ||
      graders.some(g => !['CGC', 'CBCS'].includes(g))) throw Error('invalid-route');
  const parameters = Object.fromEntries(names.map(k => [k, { accept: v => v === query.get(k) }]));
  if (graders.length) parameters['grading_company[]'] = { repeat: true, accept: v => graders.includes(v) };
  return { ...route, parameters };
}

const route = { authorized: true, qualified: true, method: 'html', methodId: 'advanced',
    dealerId, generation: 1, endpoint, limits: htmlLimits, classify: classifyReece };

export function reeceTransport(link, signal, request = fetch) {
  return async ({ url, deadline, maxBytes }) => {
    if (url !== link.url || !url.startsWith(endpoint + '?') || deadline <= Date.now())
      throw Error('invalid-dispatch');
    const timer = AbortSignal.timeout(Math.max(0, deadline - Date.now()));
    const stop = signal ? AbortSignal.any([signal, timer]) : timer;
    stop.throwIfAborted();
    const response = await request(url, { method: 'GET', redirect: 'manual', credentials: 'omit',
      headers: { 'Accept-Encoding': 'identity' }, signal: stop });
    const { headers, status, body } = response;
    const restricted = headers.has('retry-after') || headers.has('cf-mitigated') ||
      headers.has('x-ratelimit-remaining') || headers.has('ratelimit-remaining');
    if (restricted || status !== 200 || !body || headers.has('content-range') ||
        !/^text\/html(?:;\s*charset=["']?utf-8["']?)?$/i.test(headers.get('content-type')) ||
        !/^identity$/i.test(headers.get('content-encoding') ?? 'identity')) {
      await body?.cancel().catch(() => {});
      return { status, restricted };
    }
    // Identity encoding makes both payload limits observable with one byte counter.
    const buffer = new Uint8Array(maxBytes);
    let size = 0;
    for await (const chunk of body) {
      stop.throwIfAborted();
      if (size + chunk.length > maxBytes) return { status, complete: false };
      buffer.set(chunk, size);
      size += chunk.length;
    }
    stop.throwIfAborted();
    if (headers.has('content-length') && headers.get('content-length') !== String(size))
      return { status, complete: false };
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size));
    if (/challenge-platform|access denied|too many requests|<title>[^<]*captcha/i.test(text))
      return { status, restricted: true };
    return { status, complete: true, body: text, transferred: size, decoded: size };
  };
}

const heading = '<h1 class="products-title text-uppercase">Search Results</h1>';
const empty = 'Your search criteria did not yield any results. Please check your spelling and/or loosen your criteria then try again.';

function reflected(page, criteria) {
  for (const [key, value] of Object.entries({ title: criteria.title, issue_number: criteria.issue,
    price_min: criteria.priceMin, price_max: criteria.priceMax })) {
    const inputs = page.match(new RegExp('<input [^<>]*id="' + key + '"[^<>]*>', 'g'));
    if (inputs?.length !== 1 || !inputs[0].includes('name="' + key + '"') ||
        inputs[0].match(/ value="([^"]*)"/)?.[1] !== (value ?? '')) return false;
  }
  for (const [side, grade] of [['min', criteria.gradeMin], ['max', criteria.gradeMax]]) {
    const prefix = '<select name="condition_' + side + '"';
    const parts = page.split(prefix);
    if (parts.length !== 2 || !parts[1].includes('</select>')) return false;
    const selected = parts[1].split('</select>')[0].match(/<option [^<>]*\bselected\b[^<>]*>/g) ?? [];
    if (selected.length !== Number(Boolean(grade)) ||
        grade && !selected[0].includes('value="' + grade + '"')) return false;
  }
  return true;
}

export function classifyReece(page, c) {
  // Do not treat hidden templates, scripts or comments as affirmative inventory evidence.
  if (typeof page !== 'string' || /<title>[^<]*captcha/i.test(page)) return null;
  page = page.replace(/<!--[\s\S]*?(?:-->|$)|<(script|style|template)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, '');
  const sections = page.split(heading);
  if (/challenge-platform|access denied|too many requests/i.test(page) ||
      sections.length !== 2 || !page.trimEnd().endsWith('</html>') || !reflected(sections[0], c)) return null;
  const results = sections[1];
  const totals = [...results.matchAll(/<span class="products-sort-results"><strong>(0|[1-9]\d*)<\/strong> results<\/span>/g)];
  if (totals.length !== 1 || results.split('products-sort-results').length !== 2) return null;
  const count = Number(totals[0][1]);
  const listing = results.split('<div class="products-listing">');
  const omitted = [];
  if (!c.includeForeign) omitted.push('includeForeign');
  if (c.certification === 'raw' || c.certification === 'certified' && !c.companies.length)
    omitted.push('certification');
  if (c.companies.some(g => !['CGC', 'CBCS'].includes(g))) omitted.push('companies');
  const unrestricted = !c.companies.length && !c.gradeMin && !c.gradeMax;
  const graded = c.companies.length && c.gradeMin && c.gradeMin === c.gradeMax;
  const scoped = !omitted.length && !c.priceMin && !c.priceMax && /^[a-z0-9 ]+$/i.test(c.title) &&
    /^[1-9]\d*$/.test(c.issue) && (unrestricted || graded);
  if (!count) {
    if (results.indexOf('</html>') !== results.trimEnd().length - 7 ||
        listing.length !== 1 || /product-entry|entry-title|<article/i.test(results) ||
        results.split(empty).length !== 2 || results.indexOf(empty) < totals[0].index) return null;
    // The unchecked boxes cannot authenticate grader scope on an empty page.
    return { evidence: 'empty', fidelity: scoped && unrestricted ? 'exact' : 'partial',
      omitted, count: 0, countComplete: true };
  }
  if (listing.length !== 2 || listing[0].length < totals[0].index || results.includes(empty)) return null;
  const articles = listing[1].split('<article');
  const rows = articles.slice(1).map(article => /^ class="entry product-entry" sku="(\d+)" aria-label="([^"<>]+)">([\s\S]*?)<\/article>/.exec(article));
  if (listing[0].includes('<article') || !rows.length || rows.some(row => !row) ||
      rows.length > count || results.split('product-entry').length !== rows.length + 1 ||
      results.split('entry-title').length !== rows.length + 1 ||
      new Set(rows.map(row => row[1])).size !== rows.length) return null;
  let exact = scoped && rows.length === count;
  for (const [, , label, content] of rows) {
    if (!content.includes('<h2 class="entry-title">' + label + '</h2>') ||
        !content.includes('href="https://reececomics.com/product/')) return null;
    const match = /^(.+) #(\d+) (CGC|CBCS) (\d+\.\d)(?: |$)/.exec(label);
    if (!match || match[1] !== c.title.toUpperCase() || match[2] !== c.issue ||
        graded && (!c.companies.includes(match[3]) || match[4] !== c.gradeMin)) exact = false;
  }
  return { evidence: 'positive', fidelity: exact ? 'exact' : 'partial', omitted,
    count, countComplete: rows.length === count };
}

// Private composition only. The trusted host chooses one case for the entire grant flow.
export function qualificationGateway({ stage, planner, criteria, authority, signal, request, now }) {
  if (!['LOCAL', 'TEST'].includes(stage) || typeof authority?.open !== 'function')
    throw Error('restricted-qualification');
  if (![...searches, ...rawSearches].some(input => JSON.stringify(normalizeCriteria(input).criteria) === JSON.stringify(criteria)))
    throw Error('unreviewed-search');
  return reecesGateway({ planner, criteria, authority, signal, request, now });
}

// Capabilities needs only the route descriptor. Every POST binds a freshly planned link.
export function reecesGateway({ planner, criteria, authority, signal, request, now }) {
  if (!criteria) {
    const caps = createGateway({ release: 'reeces-1a', planners: [planner], policies: [route], authority,
      now, sendOnce: () => { throw Error('capabilities-only'); } });
    return envelope => {
      if (envelope.path !== '/v1/capabilities') throw Error('missing-criteria');
      return caps(envelope);
    };
  }
  const [link] = planner.plan(criteria).dealers.find(d => d.dealerId === dealerId).links;
  const policy = reecePolicy(link);
  return createGateway({ release: 'reeces-1a', planners: [planner], policies: [policy], authority,
    now, sendOnce: reeceTransport(link, signal, request) });
}
