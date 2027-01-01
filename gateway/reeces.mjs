import { allowed } from './dispatch.mjs';
import { daleId, daleSearch, highGradeSearch, reecesScope, superworldId, superworldSearch } from '../js/reeces-scope.mjs';
import { daleRoute } from './dale.mjs';
import { superworldPolicy, superworldEndpoint } from './superworld.mjs';
import { htmlTransport } from './html-transport.mjs';
import { highGradeId, highGradePolicy, highGradeEndpoint } from './high-grade.mjs';
import { searches, rawSearches } from './reeces-cases.mjs';
import { compareDecimals, grades, normalizeCriteria } from '../js/criteria.mjs';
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
    dealerId, generation: 1, endpoint, limits: htmlLimits, classify: classifyReece,
    provesSuperset: ({ criteria, facts }) => facts.evidence === 'empty' &&
      reecesScope(criteria) && criteria.certification === 'any' };

export function reeceTransport(link, signal, request = fetch) {
  // Keep dispatch bound to the exact native link. Only remove price values from
  // the outbound GET, and validate that destination independently before use.
  const url = new URL(link.url);
  if (!url.searchParams.get('price_min') && !url.searchParams.get('price_max'))
    return htmlTransport(link, endpoint, signal, request);
  reecePolicy(link);
  url.searchParams.set('price_min', '');
  url.searchParams.set('price_max', '');
  const broad = { ...link, url: url.href };
  if (!allowed(broad.url, endpoint, reecePolicy(broad).parameters)) throw Error('invalid-route');
  return htmlTransport(link, endpoint, signal, (_, options) => request(broad.url, options));
}

const heading = '<h1 class="products-title text-uppercase">Search Results</h1>';
const pagination = /pagination|[?&]page=|page \d+ of \d+|rel=["']next/i;
const empty = 'Your search criteria did not yield any results. Please check your spelling and/or loosen your criteria then try again.';

function reflected(page, criteria) {
  for (const [key, value] of Object.entries({ title: criteria.title, issue_number: criteria.issue,
    price_min: '', price_max: '' })) {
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

// Only the displayed USD field in the captured title link is qualified.
// Require the thumbnail, title and cart to identify the same product.
function pricedArticle([, sku, label, content]) {
  const body = content.replace(/(class="entry-thumbnail">)\s*<img\b[^<>]*>\s*<\/a>/i, '$1 </a>').replace(/\s+/g, ' ').trim();
  const href = /^<div href="(https:\/\/reececomics\.com\/product\/[a-z0-9-]+)" class="entry-link">/.exec(body)?.[1];
  const price = /<p class="entry-price"><strong>\$([1-9]\d*\.\d{2})<\/strong><\/p>/.exec(body)?.[1];
  if (!href || !price || !/^[A-Z0-9 #./-]+$/.test(label)) return null;
  const expected = `<div href="${href}" class="entry-link"> <a href="${href}" class="entry-thumbnail"> </a> ` +
    `<div class="entry-body"> <a href="${href}"> <h2 class="entry-title">${label}</h2> ` +
    `<p class="text-truncate"></p> <p class="entry-price"><strong>$${price}</strong></p> </a> ` +
    `<button class="btn btn-sm btn-tertiary btn-add js-add-to-cart" title="Add to Cart" data-product-id="${sku}"> ` +
    '<span class="icon icon-plus"></span> Add to Cart </button> </div> </div>';
  if (body !== expected) return null;
  const slug = label.toLowerCase().replace(/[#./]/g, '').replaceAll(' ', '-');
  const path = href.split('/').pop();
  if (path !== slug && !(path.startsWith(slug + '-') && /^\d+$/.test(path.slice(slug.length + 1)))) return null;
  return { price, href };
}

function filterReecePrices(rows, c) {
  const products = new Set();
  let count = 0, reliable = true, named = true;
  for (const row of rows) {
    const item = pricedArticle(row);
    if (!item || products.has(item.href)) return null;
    products.add(item.href);
    const match = /^(.+) #(\d+) (?:(CGC|CBCS) )?(\d+\.\d)(?: (?:WHITE|OW\/WH) PAGES)?$/.exec(row[2]);
    if (!match || match[1] !== c.title.toUpperCase() || match[2] !== c.issue ||
        !grades.some(([value]) => value === match[4]) ||
        (c.gradeMin && compareDecimals(match[4], c.gradeMin) < 0) ||
        (c.gradeMax && compareDecimals(match[4], c.gradeMax) > 0) ||
        (c.companies.length && !c.companies.includes(match[3]))) reliable = false;
    if ((c.priceMin && compareDecimals(item.price, c.priceMin) < 0) ||
        (c.priceMax && compareDecimals(item.price, c.priceMax) > 0)) continue;
    if (!match?.[3]) named = false;
    count++;
  }
  // A locally exhausted partial set is not the dealer's explicit zero (#088).
  const omitted = c.certification === 'raw' ? ['certification'] : [];
  const complete = reliable && !omitted.length;
  return { evidence: count ? 'positive' : 'empty', fidelity: complete && named ? 'exact' : 'partial',
    omitted, count: count || (complete ? 0 : null), countComplete: Boolean(count || complete) };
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
  const omitted = ['priceMin', 'priceMax'].filter(key => c[key]);
  const priced = omitted.length > 0;
  if (priced && !reecesScope(c)) return null;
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
        listing.length !== 1 || /product-entry|entry-title|<article/i.test(results) || pagination.test(results) ||
        results.split(empty).length !== 2 || results.indexOf(empty) < totals[0].index) return null;
    // The unchecked boxes cannot authenticate grader scope on an empty page.
    return { evidence: 'empty', fidelity: priced && c.certification === 'any' ? 'broadened' :
      scoped && unrestricted ? 'exact' : 'partial',
      omitted, count: 0, countComplete: true };
  }
  if (listing.length !== 2 || listing[0].length < totals[0].index || results.includes(empty)) return null;
  const articles = listing[1].split('<article');
  const rows = articles.slice(1).map(article => /^ class="entry product-entry" sku="(\d+)" aria-label="([^"<>]+)">([\s\S]*?)<\/article>/.exec(article));
  if (listing[0].includes('<article') || !rows.length || rows.some(row => !row) ||
      rows.length > count || results.split('product-entry').length !== rows.length + 1 ||
      results.split('entry-title').length !== rows.length + 1 ||
      new Set(rows.map(row => row[1])).size !== rows.length) return null;
  if (priced) {
    if (rows.length !== count || pagination.test(results) || results.indexOf('</html>') !== results.trimEnd().length - 7 ||
        (results.match(/<article\b/gi) ?? []).length !== count ||
        results.split('entry-price').length !== count + 1 ||
        results.split('</article>').length !== count + 1) return null;
    return filterReecePrices(rows, c);
  }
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
export function reecesGateway({ planner, criteria, authority, signal, request, now, highGrade = false, superworld = false, dale = false }) {
  const high = highGrade === true && (!criteria || highGradeSearch(criteria));
  const dr = dale === true && (!criteria || daleSearch(criteria));
  const sw = superworld === true && (!criteria || superworldSearch(criteria));
  if (!criteria) {
    const policies = [route];
    if (high) policies.push(highGradePolicy(null, null, true));
    if (dr) policies.push(daleRoute().policy);
    if (sw) policies.push(superworldPolicy(null, null, true));
    const caps = createGateway({ release: 'reeces-1a', planners: [planner], policies, authority,
      now, sendOnce: () => { throw Error('capabilities-only'); } });
    return envelope => {
      if (envelope.path !== '/v1/capabilities') throw Error('missing-criteria');
      return caps(envelope);
    };
  }
  const { dealers } = planner.plan(criteria);
  const policies = [];
  const transports = new Map();
  // Rejected routes never enter the grant. Keep the other dealer available.
  if ((!high && !sw && !dr) || reecesScope(criteria)) {
    try {
      const [link] = dealers.find(d => d.dealerId === dealerId).links;
      const policy = reecePolicy(link);
      transports.set(dealerId, reeceTransport(link, signal, request));
      policies.push(policy);
    } catch (error) {
      if (!high && !sw && !dr) throw error;
    }
  }
  if (dr) {
    const links = dealers.find(d => d.dealerId === daleId)?.links;
    if (links?.length === 1) {
      const route = daleRoute(links[0], criteria, signal, request);
      if (route) {
        policies.push(route.policy);
        transports.set(daleId, route.send);
      }
    }
  }
  for (const [enabled, id, policy, destination] of [
    [high, highGradeId, highGradePolicy, highGradeEndpoint],
    [sw, superworldId, superworldPolicy, superworldEndpoint],
  ]) {
    if (!enabled) continue;
    const links = dealers.find(d => d.dealerId === id)?.links;
    if (links?.length !== 1) continue;
    try {
      policies.push(policy(links[0], criteria, true));
      transports.set(id, htmlTransport(links[0], destination, signal, request));
    } catch (error) {
      if (error.message !== 'invalid-route') throw error;
    }
  }
  return createGateway({ release: 'reeces-1a', planners: [planner], policies, authority,
    now, sendOnce: input => transports.get(input.dealerId)(input) });
}
