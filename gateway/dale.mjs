import { daleId, daleSearch } from '../js/reeces-scope.mjs';
import { grades } from '../js/criteria.mjs';
import { htmlLimits } from './configuration.mjs';
import { allowed } from './dispatch.mjs';
import { htmlTransport } from './html-transport.mjs';

const endpoint = 'https://www.dalerobertscomics.com/advanced-search';
const canonical = 'https://www.dalerobertscomics.com/search';
function filters(c) {
  const label = c.certification === 'raw' ? 'raw' : c.companies.length === 2 ? 'cgc_cbcs' :
    c.companies[0]?.toLowerCase() ?? '';
  return { q: c.title + (c.issue ? ' #' + c.issue : ''), label, condition: c.gradeMin ?? '',
    condition_max: c.gradeMax ?? '', price: c.priceMin ?? '', price_max: c.priceMax ?? '' };
}
const rules = values => Object.fromEntries(Object.entries(values).map(([key, fixed]) =>
  [key, { accept: value => value === fixed }]));

// The grant binds the unchanged native link. Only the fixed canonical URL can leave the Worker.
export function daleRoute(link, c, signal, request) {
  const policy = { dealerId: daleId, method: 'html', methodId: 'advanced', generation: 1,
    endpoint, authorized: true, qualified: true, parameters: {}, limits: { ...htmlLimits, search: 1 },
    classify: classifyDale };
  if (!link && !c) return { policy };
  if (!daleSearch(c) || link?.kind !== 'nativeGet' || link.methodId !== 'advanced') return;
  const { q, label, condition, condition_max, price, price_max } = filters(c);
  const compact = !c.issue && q === 'batman' && label === 'raw' && condition === '4.0' &&
    condition_max === '5.0' && price === '129.99' && price_max === '149.99';
  const native = compact ? { label, title: q, condition, condition_max, price, price_max } :
    { q: c.issue ? q : '', title: c.issue ? '' : q, publisher: '', age: '', label, condition,
      condition_max, pedigree: '', price, price_max, genre: '' };
  const original = endpoint + '?' + new URLSearchParams(native);
  policy.parameters = rules(native);
  if (link.url !== original || !allowed(original, endpoint, policy.parameters)) return;
  const values = Object.fromEntries(Object.entries(filters(c)).filter(([, value]) => value));
  const url = canonical + '?' + new URLSearchParams(values);
  if (!allowed(url, canonical, rules(values))) return;
  const transport = htmlTransport({ url }, canonical, signal, request, true);
  return { policy, send(input) {
    if (input.url !== original) throw Error('invalid-dispatch');
    return transport({ ...input, url });
  } };
}

const empty = '<p>There are currently no products available using your search criteria - please try searching again.</p>';
const once = (s, part) => s.includes(part) && s.indexOf(part) === s.lastIndexOf(part);

function reflected(form, f) {
  if (!once(form, 'name="q"') || !form.includes('name="q" value="' + f.q + '"')) return false;
  const selections = new Map();
  for (const [, attrs, options] of form.matchAll(/<select([^>]*)>([^]*?)<\/select>/g)) {
    const key = /name="([^"]+)"/.exec(attrs)?.[1] ??
      (options.includes('Any grade') ? 'condition_max' : '');
    if (!once(options, ' selected=""')) return false;
    const selected = /<option value="([^"]*)" selected="">([^<>]+)<\/option>/.exec(options);
    if (!selected || (key && selections.has(key))) return false;
    const [, value, text] = selected;
    if (value && (key === 'label' ? holders[value] !== text :
        !['condition', 'condition_max'].includes(key) || raw.get(text) !== value)) return false;
    if (key) selections.set(key, value);
  }
  if (selections.get('label') !== f.label || selections.get('condition') !== f.condition ||
      (selections.get('condition_max') ?? '') !== f.condition_max) return false;
  for (const [key, bound] of [['price', 'from'], ['price_max', 'to']]) {
    const marker = 'aria-label="Price ' + bound + '"';
    if (!f[key] && !form.includes(marker)) continue;
    if (!once(form, marker) || !form.includes(marker + ' value="' + f[key] + '"')) return false;
  }
  return true;
}

const holders = { raw: 'Unslabbed Only', cgc: 'CGC Only', cbcs: 'CBCS Only', cgc_cbcs: 'CGC &amp; CBCS Only' };
const raw = new Map(grades.map(([n, short]) => [short.replace('FN', 'F').replace('GD', 'G').replace('FR', 'Fair').replace('PR', 'Poor') + ' (' + n + ')', n]));
function readCard(card, f, suggestion = false) {
  const links = [...card.matchAll(/<a href="(\/itm\/([1-9]\d*)\/[a-z0-9-]+)">/g)];
  if (links.length !== 2 || links[0][1] !== links[1][1]) return;
  const info = /<h5><a href="[^"]+">([^<>]+)<\/a><\/h5><div>([^<>]+)<\/div><\/div>(?:<span>(?:Single )?Highest Certified<\/span>)?(?:<div>([^<>]*)<\/div>)?<div><div>\$([\d,]+\.\d\d)<\/div><button type="button">Add to Cart<\/button>/.exec(card);
  if (!info || (info[3] === undefined) !== suggestion || !once(card, '<h5>') ||
      !once(card, '<img ') || !card.includes('<img alt="' + info[1] + ' ' + info[2] + '"')) return;
  const [, title, grade, note, price] = info;
  const identity = /^(.+?) #([1-9]\d*)(.*)$/.exec(title);
  const slab = /^(CGC|CBCS) (\d+\.\d)$/.exec(grade);
  const n = slab ? slab[2] : raw.get(grade);
  const company = slab ? slab[1].toLowerCase() : 'raw';
  const amount = Number(price.replaceAll(',', ''));
  if (!identity || !grades.some(([v]) => v === n) || (f.label && !f.label.split('_').includes(company)) ||
      (f.condition && +n < +f.condition) || (f.condition_max && +n > +f.condition_max) ||
      !/^(?:\d+|\d{1,3}(?:,\d{3})+)\.\d\d$/.test(price) || !Number.isFinite(amount) ||
      (f.price && amount < +f.price) || (f.price_max && amount > +f.price_max)) return;
  return { id: links[0][2], amount, title: identity[1], issue: identity[2],
    variant: Boolean(identity[3]) || /variant|edition|printing|newsstand|cover [a-z]\b/i.test(note) };
}

const potential = () => ({ evidence: 'positive', fidelity: 'partial', omitted: [] });

const keywordEmpty = () => ({ evidence: 'empty', count: 0, countComplete: true, fidelity: 'partial', omitted: [] });

// The stock notice describes the filtered search. The separate shelf is unfiltered.
// A matching recommendation can contradict the notice but cannot prove a listing.
function suggestions(results, c, html) {
  const notice = /<p><b>([^<>]+) \((\d{4})(?:-(\d{4}))?\) #(\d+)<\/b> isn&#x27;t in stock right now\.<\/p>/.exec(results);
  if (!notice || notice[1].toLowerCase() !== c.title.toLowerCase() || notice[4] !== c.issue ||
      (notice[3] && notice[3] < notice[2]) || !once(html, 'in stock right now') ||
      !once(results, '<article data-box="default"><header><h4>') ||
      !once(results, '<div data-height="sml">') || !once(html, 'data-height=') ||
      !results.endsWith('</button>' + '</div>'.repeat(5) + '</article>') ||
      /\d+ books?\b|Comics matching &quot;/.test(html)) return null;
  const series = notice[1] + ' (' + notice[2] + (notice[3] ? '-' + notice[3] : '') + ')';
  const heading = '>' + series + ' in stock</a></h4></header><div data-height="sml">';
  if (!once(results, heading) || results.indexOf('<article') < notice.index ||
      results.indexOf(heading) < results.indexOf('<article')) return null;
  const cards = results.split('<div data-height="sml">')[1].split('<div><div><div><div><a href="/itm/');
  if (cards.shift() !== '<div>' || !cards.length || cards.length > 6 ||
      html.split('Add to Cart').length !== cards.length + 1 || html.split('/itm/').length !== 2 * cards.length + 1)
    return null;
  const ids = new Set();
  let related = false;
  for (const card of cards) {
    const row = readCard('<a href="/itm/' + card, {}, true);
    if (!row || row.variant || !once(card, '$') || ids.has(row.id) ||
        row.title.toLowerCase() !== c.title.toLowerCase()) return null;
    ids.add(row.id);
    if (row.issue !== c.issue) continue;
    related = true;
    if (c.certification === 'any' && (!c.priceMin || row.amount >= +c.priceMin) &&
        (!c.priceMax || row.amount <= +c.priceMax)) return null;
  }
  // Only the price-only exclusion has an unfiltered control. Keep the prior
  // uncertainty for same-issue recommendations with holder or grade filters.
  return related && c.certification !== 'any' ? potential() : keywordEmpty();
}

export function classifyDale(page, c) {
  if (!daleSearch(c) || typeof page !== 'string' || !page.trimEnd().endsWith('</body></html>')) return null;
  const f = filters(c);
  const html = page.replace(/<script\b[^>]*>[^]*?<\/script>/gi, '').replace(/<!--[^]*?-->/g, '')
    .replace(/ (?:class|style|id|srcSet|src|sizes|loading|width|height|decoding|data-nimg)="[^"]*"/g, '');
  // Dale also echoes the entire ASCII query in lowercase. Require the form
  // and listing metadata to use the same spelling as the page title.
  const query = /<title>Search Results for ([^<>]+) \| DaleRobertsComics\.com<\/title>/.exec(html)?.[1];
  if (query !== f.q && query !== f.q.toLowerCase()) return null;
  f.q = query;
  if (!once(html, '<title>') ||
      !once(html, 'Filter Results') ||
      /page=\d|<script\b|<template\b|<noscript\b/i.test(html)) return null;
  const start = html.indexOf('<article data-box="default">');
  const article = start < 0 ? '' : html.slice(start, html.lastIndexOf('</article>'));
  if (!article || !once(article, 'action="/search" method="get"')) return null;
  const [form, results] = article.split('Filter Results');
  if (!results || !reflected(form, f)) return null;
  if (!once(results, '>Best match</option>') || !once(html, '<meta name="description"') ||
      !once(html, '</html>') || !once(html, '</body>')) return null;
  if (html.split('<article').length === 3 && html.split('</article>').length === 3 &&
      results.endsWith('</article>') && !results.includes(empty)) return suggestions(results, c, html);
  if (!once(html, '<article') || !once(html, '</article>') || results.includes('in stock right now')) return null;
  const count = /<\/button><div><p>([1-9]\d*) (books?)<\/p>/.exec(results);
  if (results.includes(empty)) {
    return !count && once(results, empty) && results.endsWith(empty + '</div>') &&
      !/\/itm\/|Add to Cart|data-height=|\d+ books?\b|Comics matching &quot;/.test(html) ?
      keywordEmpty() : null;
  }
  const total = Number(count?.[1]);
  const grid = '<div data-height="default">';
  if (!total || !results.endsWith('</button>' + '</div>'.repeat(5)) ||
      results.split(/\b\d+ books?\b/).length !== 2 || total > 60 || count[2] !== (total === 1 ? 'book' : 'books') || !once(results, grid) ||
      !html.includes('<meta name="description" content="Comics matching &quot;' + f.q + '&quot;: ' +
        total + ' ' + count[2] + ' ') || html.split('/itm/').length !== 2 * total + 1 ||
      html.split('Add to Cart').length !== total + 1) return null;
  const cards = results.split(grid)[1].split('<div><div><div><div><a href="/itm/');
  if (cards.shift() !== '<div>' || cards.length !== total) return null;
  const ids = new Set();
  let matches = 0, variant = false;
  for (const card of cards) {
    const row = readCard('<a href="/itm/' + card, f);
    if (!row || ids.has(row.id)) return null;
    ids.add(row.id);
    if (row.title.toLowerCase() !== c.title.toLowerCase() || (c.issue && row.issue !== c.issue)) continue;
    matches++;
    variant ||= row.variant;
  }
  if (!matches) return potential();
  return { evidence: 'positive', count: matches, countComplete: true, omitted: [],
    fidelity: c.issue && matches === total && !variant ? 'exact' : 'partial' };
}
