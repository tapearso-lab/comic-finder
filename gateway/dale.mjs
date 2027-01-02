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

function reflected(form, f, reject, notice = false) {
  if (!once(form, 'name="q"') || !form.includes('name="q" value="' + f.q + '"')) return reject('form-query');
  const selections = new Map();
  for (const [, attrs, options] of form.matchAll(/<select([^>]*)>([^]*?)<\/select>/g)) {
    const key = /name="([^"]+)"/.exec(attrs)?.[1] ??
      (options.includes('Any grade') ? 'condition_max' : '');
    const mismatch = key === 'label' ? 'certification' : key === 'condition' ? 'grade-min' :
      key === 'condition_max' ? 'grade-max' : 'other-select';
    if (notice && !options.includes(' selected')) continue;
    if (!once(options, ' selected=""')) return reject(mismatch);
    const selected = /<option value="([^"]*)" selected="">([^<>]+)<\/option>/.exec(options);
    if (!selected || (key && selections.has(key))) return reject(mismatch);
    const [, value, text] = selected;
    if (value && (key === 'label' ? holders[value] !== text :
        !['condition', 'condition_max'].includes(key) || raw.get(text) !== value)) return reject(mismatch);
    if (key) selections.set(key, value);
  }
  function conflicts(key, fallback) {
    const value = selections.get(key) ?? fallback;
    return (value || !notice) && value !== f[key];
  }
  if (conflicts('label')) return reject('certification');
  if (conflicts('condition')) return reject('grade-min');
  if (conflicts('condition_max', '')) return reject('grade-max');
  for (const [key, bound] of [['price', 'from'], ['price_max', 'to']]) {
    const marker = 'aria-label="Price ' + bound + '"';
    if ((notice || !f[key]) && !form.includes(marker)) continue;
    const blank = notice && form.includes(marker + ' value=""');
    if (!once(form, marker) || (!blank && !form.includes(marker + ' value="' + f[key] + '"')))
      return reject(key === 'price' ? 'price-min' : 'price-max');
  }
  return true;
}

const holders = { raw: 'Unslabbed Only', cgc: 'CGC Only', cbcs: 'CBCS Only', cgc_cbcs: 'CGC &amp; CBCS Only' };
const raw = new Map(grades.map(([n, short]) => [short.replace('FN', 'F').replace('GD', 'G').replace('FR', 'Fair').replace('PR', 'Poor') + ' (' + n + ')', n]));
function readCard(card, f, reject) {
  const invalid = detail => reject('listing-' + detail);
  const links = [...card.matchAll(/<a href="(\/itm\/([1-9]\d*)\/[a-z0-9-]+)">/g)];
  if (links.length !== 2 || links[0][1] !== links[1][1]) return invalid('links');
  const info = /<h5><a href="[^"]+">([^<>]+)<\/a><\/h5><div>([^<>]+)<\/div><\/div>(?:<span>(?:Single )?Highest Certified<\/span>)?(?:<div>([^<>]*)<\/div>)?<div><div>\$([\d,]+\.\d\d)<\/div><button type="button">Add to Cart<\/button>/.exec(card);
  if (!info) {
    if (!/<div>\$[\d,]+\.\d\d<\/div>/.test(card)) return invalid('price');
    if (!/<\/h5><div>[^<>]+<\/div>/.test(card)) return invalid('grade');
    return invalid('markup');
  }
  if (info[3] === undefined || !once(card, '<h5>')) return invalid('markup');
  if (!once(card, '<img ') || !card.includes('<img alt="' + info[1] + ' ' + info[2] + '"'))
    return invalid('image');
  const [, title, grade, note, price] = info;
  const identity = /^(.+?) #([1-9]\d*)(.*)$/.exec(title);
  const slab = /^(CGC|CBCS) (\d+\.\d)$/.exec(grade);
  const n = slab ? slab[2] : raw.get(grade);
  const company = slab ? slab[1].toLowerCase() : 'raw';
  const amount = Number(price.replaceAll(',', ''));
  if (!identity) return invalid('identity');
  if (!grades.some(([v]) => v === n) || (f.label && !f.label.split('_').includes(company)) ||
      (f.condition && +n < +f.condition) || (f.condition_max && +n > +f.condition_max)) return invalid('grade');
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)\.\d\d$/.test(price) || !Number.isFinite(amount) ||
      (f.price && amount < +f.price) || (f.price_max && amount > +f.price_max)) return invalid('price');
  return { id: links[0][2], title: identity[1], issue: identity[2],
    variant: Boolean(identity[3]) || /variant|edition|printing|newsstand|cover [a-z]\b/i.test(note) };
}

const potential = () => ({ evidence: 'positive', fidelity: 'partial', omitted: [] });

const keywordEmpty = () => ({ evidence: 'empty', count: 0, countComplete: true, fidelity: 'partial', omitted: [] });

// Scope a negative response to the search article. Skip separate merchandising
// regions after the statement, retaining any primary content after each region.
const stockWords = /in\s+stock\s+right\s+now/;
function primaryResponse(html) {
  const sort = html.indexOf('>Best match</option>');
  if (sort < 0) return html;
  const tags = /<(\/?)(article|aside)\b[^>]*>/gi;
  tags.lastIndex = sort;
  let kept = '', from = 0;
  const stack = [];
  for (let match; (match = tags.exec(html));) {
    const tag = match[2].toLowerCase();
    if (!stack.length) {
      if (match[1]) break;
      if (!from) {
        const intro = html.slice(sort, match.index);
        if (!intro.includes(empty) && !stockWords.test(intro)) return html;
      }
      kept += html.slice(from, match.index);
    }
    if (!match[1]) stack.push(tag);
    else if (stack.pop() !== tag) return html;
    else if (!stack.length) from = tags.lastIndex;
  }
  return from && !stack.length ? kept + html.slice(from) : html;
}

function stockNotice(results, c, html, document, reject) {
  const sort = results.indexOf('</select>', results.indexOf('>Best match</option>'));
  if (sort < 0) return reject('sort');
  const body = results.slice(sort + '</select>'.length).replace(/\s+/g, ' ');
  const start = body.search(/<p\b/);
  // Inspect the same region before presentation cleanup hides explicit ad markers.
  const rawStart = document.indexOf('>Best match</option>');
  const context = document.slice(rawStart, document.indexOf('</p>', rawStart));
  const incidental = /\brole=["']?(?:complementary|banner)|\shidden\b|\bdata-ad\b|aria-hidden=["']?true/i;
  const decoration = /\b(?:class|id)=["'][^"']*\b(?:ad|ads|advertisement|sponsored|hidden)\b|style=["'][^"']*(?:display:\s*none|visibility:\s*hidden)/i;
  if (start < 0 || body.slice(0, start).replace(/<\/?div\b[^>]*>/g, '').trim() ||
      incidental.test(context) || decoration.test(context))
    return reject('notice-context');
  if (!once(html.replace(/\s+/g, ' '), 'in stock right now')) return reject('notice-multiple');
  const notice = /^<p\b[^>]*> *<b\b[^>]*> *([^<>]+?) \((\d{4})(?:-(\d{4}))?\) #(\d+) *<\/b> isn&#x27;t in stock right now\. *<\/p>/.exec(body.slice(start));
  if (!notice) return reject('notice-format');
  if (notice[1].toLowerCase() !== c.title.toLowerCase() || notice[4] !== c.issue) return reject('notice-identity');
  if (notice[3] && notice[3] < notice[2]) return reject('series-years');
  if (html.includes(empty) || /\/itm\/|Add to Cart|data-height=|\d+ books?\b|Comics matching &quot;/.test(html))
    return reject('stock-conflict');
  return keywordEmpty();
}

export function classifyDale(page, c, _link, observation) {
  function reject(reason) {
    if (observation) observation.reason = reason;
    return null;
  }
  if (!daleSearch(c)) return reject('scope');
  if (typeof page !== 'string') return reject('body-type');
  if (!page.trimEnd().endsWith('</body></html>')) return reject('termination');
  const f = filters(c);
  const document = page.trimEnd().replace(/<script\b[^>]*>[^]*?<\/script>/gi, '').replace(/<!--[^]*?-->/g, '');
  let html = document
    .replace(/ (?:class|style|id|srcSet|src|sizes|loading|width|height|decoding|data-nimg)="[^"]*"/g, '');
  // Dale also echoes the entire ASCII query in lowercase. Require the form
  // and listing metadata to use the same spelling as the page title.
  const query = /<title>Search Results for ([^<>]+) \| DaleRobertsComics\.com<\/title>/.exec(html)?.[1];
  if (query !== f.q && query !== f.q.toLowerCase()) return reject(query ? 'title-query' : 'title-format');
  f.q = query;
  html = primaryResponse(html);
  if (!once(html, '<title>') ||
      !once(html, 'Filter Results') ||
      /<script\b|<template\b|<noscript\b/i.test(html)) return reject('markup');
  if (!once(html, '<meta name="description"') ||
      !once(html, '</html>') || !once(html, '</body>')) return reject('markup');
  if (/page=\d/.test(html)) return reject('pagination');
  const start = html.indexOf('<article data-box="default">');
  const article = start < 0 ? '' : html.slice(start, html.lastIndexOf('</article>'));
  if (!article || !once(article, 'action="/search" method="get"')) return reject('search-form');
  const [form, results] = article.split('Filter Results');
  if (!results) return reject('results');
  const notice = stockWords.test(results);
  if (!reflected(form, f, reject, notice)) return null;
  if (!once(results, '>Best match</option>')) return reject('sort');
  if (!once(html, '<article') || !once(html, '</article>')) return reject('articles');
  if (notice) return stockNotice(results, c, html, document, reject);
  const count = /<\/button><div><p>([1-9]\d*) (books?)<\/p>/.exec(results);
  if (results.includes(empty)) {
    return !count && once(results, empty) && results.endsWith(empty + '</div>') &&
      !/\/itm\/|Add to Cart|data-height=|\d+ books?\b|Comics matching &quot;/.test(html) ?
      keywordEmpty() : reject('empty-conflict');
  }
  const total = Number(count?.[1]);
  const grid = '<div data-height="default">';
  if (!total) return reject('inventory-count');
  if (total > 60) return reject('inventory-limit');
  if (!results.endsWith('</button>' + '</div>'.repeat(5)) ||
      results.split(/\b\d+ books?\b/).length !== 2 || count[2] !== (total === 1 ? 'book' : 'books') || !once(results, grid))
    return reject('inventory-structure');
  if (!html.includes('<meta name="description" content="Comics matching &quot;' + f.q + '&quot;: ' +
        total + ' ' + count[2] + ' ')) return reject('inventory-description');
  if (html.split('/itm/').length !== 2 * total + 1) return reject('listing-links');
  if (html.split('Add to Cart').length !== total + 1) return reject('inventory-incomplete');
  const cards = results.split(grid)[1].split('<div><div><div><div><a href="/itm/');
  if (cards.shift() !== '<div>' || cards.length !== total) return reject('inventory-incomplete');
  const ids = new Set();
  let matches = 0, variant = false;
  for (const card of cards) {
    const row = readCard('<a href="/itm/' + card, f, reject);
    if (!row) return null;
    if (ids.has(row.id)) return reject('duplicate-id');
    ids.add(row.id);
    if (row.title.toLowerCase() !== c.title.toLowerCase() || (c.issue && row.issue !== c.issue)) continue;
    matches++;
    variant ||= row.variant;
  }
  if (!matches) return potential();
  return { evidence: 'positive', count: matches, countComplete: true, omitted: [],
    fidelity: c.issue && matches === total && !variant ? 'exact' : 'partial' };
}
