import { compareDecimals, wholeDollarBounds } from '../js/criteria.mjs';
import { htmlLimits } from './configuration.mjs';
import { allowed } from './dispatch.mjs';
import { highGradeSearch } from '../js/reeces-scope.mjs';

export const highGradeId = 'high-grade-comics';
export const highGradeEndpoint = 'https://www.highgradecomics.com/search-results/';

const companies = { CGC: '2', PGX: '3', CBCS: '4' };

export function highGradeParameters(link, c) {
  if (!highGradeSearch(c) || link.kind !== 'nativeGet' || link.methodId !== 'advanced')
    throw Error('invalid-route');
  const grade = value => value ? value.replace(/\.0$/, '') : '0';
  const bounds = wholeDollarBounds(c);
  const values = {
    dynamic: 'search_results', title_starts_with: c.title, title_contains: '', issue_numbers: c.issue,
    publisher_id: '0', genre_id: '0', age_id: '0', pedigree_id: '0',
    tp_grader_id: c.certification === 'raw' ? '1' : c.certification === 'any' ? '0' :
      c.companies.length ? companies[c.companies[0]] : '-1',
    min_grade_index: grade(c.gradeMin), max_grade_index: grade(c.gradeMax),
    min_price: bounds.priceMin ?? '', max_price: bounds.priceMax ?? '', location_id: '0', submit: 'Search',
  };
  const parameters = Object.fromEntries(Object.entries(values).map(([key, expected]) =>
    [key, { accept: value => value === expected }]));
  if (!allowed(link.url, highGradeEndpoint, parameters)) throw Error('invalid-route');
  return parameters;
}

// Only a reviewed extractor can establish visible, search-specific rows,
// reflected controls, explicit empty text and document completeness.
export function classifyHighGrade(facts, c, link) {
  if (!facts || facts.complete !== true || facts.url !== link.url ||
      !Array.isArray(facts.rows) || facts.total !== facts.rows.length) return null;
  const { rows, total, empty } = facts;
  if (empty !== (total === 0) || !highGradeSearch(c)) return null;
  // Numeric raw bounds do not prove interval overlap. The legacy all-certified
  // selector does not establish complete coverage across grading companies.
  const rawBounds = c.certification !== 'certified' && (c.gradeMin || c.gradeMax);
  const allCertified = c.certification === 'certified' && !c.companies.length;
  const bounds = wholeDollarBounds(c);
  let count = 0;
  const seen = new Set();
  let exact = !rawBounds && !allCertified;
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || !row.id.trim() || seen.has(row.id) ||
        typeof row.title !== 'string' || !row.title.toLowerCase().startsWith(c.title.toLowerCase()) ||
        row.issue !== c.issue ||
        typeof row.variant !== 'boolean') return null;
    seen.add(row.id);
    // Validate the entire dealer result before trusting even an empty local subset.
    const price = row.dollars;
    if (typeof price !== 'string' || !/^[1-9]\d{0,63}$/.test(price) ||
        (bounds.priceMin && compareDecimals(price, bounds.priceMin) < 0) ||
        (bounds.priceMax && compareDecimals(price, bounds.priceMax) > 0)) return null;
    if ((!c.priceMin || compareDecimals(price, c.priceMin) >= 0) &&
        (!c.priceMax || compareDecimals(price, c.priceMax) <= 0)) count++;
    if (row.variant || row.title.toLowerCase() !== c.title.toLowerCase())
      exact = false;
  }
  // A locally empty partial subset is not a dealer-reported zero.
  if (!exact && total && !count)
    return { evidence: 'empty', fidelity: 'partial', omitted: [], count: null, countComplete: false };
  return { evidence: count ? 'positive' : 'empty', fidelity: exact ? 'exact' : 'partial',
    omitted: [], count, countComplete: true };
}

// A trusted deployment must opt in. Capabilities have no search criteria yet.
export function highGradePolicy(link, criteria, active = false) {
  const enabled = active === true && (!link || highGradeSearch(criteria));
  return { dealerId: highGradeId, method: 'html', methodId: 'advanced', generation: 1,
    endpoint: highGradeEndpoint, authorized: enabled, qualified: enabled,
    limits: { ...htmlLimits, search: 1 },
    parameters: link ? highGradeParameters(link, criteria) : {},
    classify: (page, c, target) => enabled ? classifyHighGrade(extractHighGrade(page, c, target), c, target) : null };
}

// Numeric point labels from the independent #058B selector capture.
// Unmapped conditions and interval labels do not establish a point grade.
const points = new Map([
  ['Gem Mint', 10], ['Mint', 9.9], ['NM/M', 9.8], ['NM+', 9.6], ['NM', 9.4], ['NM-', 9.2],
  ['VF/NM', 9], ['VF+', 8.5], ['VF', 8], ['VF-', 7.5], ['F/VF', 7], ['F+', 6.5],
  ['F', 6], ['F-', 5.5], ['VG/F', 5], ['VG+', 4.5], ['VG', 4], ['VG-', 3.5],
  ['G/VG', 3], ['G+', 2.5], ['G', 2], ['G-', 1.8], ['Fr/G', 1.5], ['Fr', 1], ['Pr', 0.5],
]);

function readListing(gradeCell, priceCell, c) {
  const grade = /^class="catalog">(?:(CGC|CBCS|PGX) (\d+\.\d) )?([^<>]+)<\/td> $/.exec(gradeCell);
  const price = /^class="catalog" style="text-align: right;">\$([1-9]\d{0,2}(?:,\d{3})*)<\/td> $/.exec(priceCell);
  if (!grade || !price) return;
  const [, company, numeric, label] = grade;
  const point = points.get(label);
  const digits = price[1].replaceAll(',', '');
  if (digits.length > 64) return;
  if (!point || (company && numeric !== point.toFixed(1)) ||
      (c.certification === 'raw' && company) || (c.certification === 'certified' && !company) ||
      (c.companies.length && company !== c.companies[0]) ||
      (c.gradeMin && point < Number(c.gradeMin)) || (c.gradeMax && point > Number(c.gradeMax))) return;
  return { company, numeric, label, dollars: digits };
}

function plainSlug(suffix, { company, numeric, label }) {
  const prefix = company ? company.toLowerCase() + '-' + numeric.replace('.', '-') + '-' : '';
  return suffix === prefix + label.toLowerCase().replace(/[ /]/g, '-').replace(/[+-]$/, '');
}

const heading = '<h1>Bob&#39;s Book Finder:&nbsp;&nbsp;Results</h1>';
const noBooks = "<p class='callout'>Our inventory currently does not include any books matching your search criteria.<br>Please change your criteria to continue.</p>";
const table = '<table width=100% class="book-finder-results">';
const filters = ['new_only', 'pedigrees_only', 'scans_only', 'bids_only'];

// #090-B. Read the four filter reset targets as text only. In particular, the
// empty response has no listing links and no positive-page wish list URL.
export function extractHighGrade(page, c, link) {
  if (!highGradeSearch(c) || typeof page !== 'string' || !page.trimEnd().endsWith('</body></html>') ||
      page.split('<title>Search Results – High Grade Comics</title>').length !== 2 ||
      page.split('</html>').length !== 2 || page.split(heading).length !== 2 ||
      /challenge-platform|access denied|too many requests|g-recaptcha|cf-turnstile|verify you are human/i.test(page)) return null;
  const parts = page.split('<!-- BEGIN ARTICLE -->');
  if (parts.length !== 2 || !parts[0].trimEnd().endsWith('<main class="content">')) return null;
  const before = parts[0].toLowerCase();
  if (before.lastIndexOf('<!--') > before.lastIndexOf('-->') ||
      ['script', 'template', 'style', 'noscript'].some(tag =>
        before.lastIndexOf('<' + tag) > before.lastIndexOf('</' + tag + '>'))) return null;
  const end = parts[1].split('<!-- END ARTICLE -->');
  if (end.length !== 2 || !end[1].includes('</main>')) return null;
  const scripts = end[0].split('<script language="JavaScript">');
  if (scripts.length !== 3 || !/<\/script>\s*<\/td>\s*<\/tr>\s*<\/table>\s*<\/center>\s*$/.test(scripts[1]) ||
      scripts[1].split('</script>').length !== 2 || !scripts[2].trimEnd().endsWith('</script>    </div>') ||
      scripts[2].split('</script>').length !== 2 || /<script|<!--/i.test(scripts[2])) return null;
  const limits = [...scripts[1].matchAll(/for \(i = 1; i <= (\d+); i\+\+\)/g)].map(m => m[1]);
  if (limits.length !== 2 || limits[0] !== limits[1]) return null;
  const base = '/search-results/' + new URL(link.url).search;
  const targets = [...scripts[2].matchAll(/location\.replace\("([^"]*)"\);/g)].map(m => m[1]);
  if (targets.length !== 8 || filters.some((key, i) =>
    targets[2 * i] !== base + '&' + key + '=1' || targets[2 * i + 1] !== base)) return null;

  const visible = scripts[0].trim().replace(/\s+/g, ' ');
  const prefix = '<div class="article_clean_full_with_nav" style="min-height: 520px;"> ' + heading + ' <center> ';
  if (!visible.startsWith(prefix) ||
      /\bpagination\b|\bpage\s+\d+\s+of\b|[?&]page=|rel=["']next["']/i.test(visible) ||
      /<!--|<(?:script|style|template|noscript|iframe)\b|\bhidden\b|display:\s*none/i
      .test(visible.replace(/<div id="stackActions\[\d+\]" style="display: none">/g, ''))) return null;
  const sections = visible.slice(prefix.length).split(table);
  if (sections.length !== 2) return null;
  const [summary, body] = sections;
  const form = body.split('</form>');
  const selected = c.certification === 'raw' ? '1 selected>Unslabbed Books Only' :
    c.certification === 'certified' ? '-1 selected>CGC/PGX Graded Books Only' :
      '0 selected>No Grading Preference';
  if (form.length !== 2 || !form[0].startsWith(' <tr> <td align="center" valign="top"> <form name="filter_form">') ||
      !form[0].includes('<select name="grader" onChange="selectGrader(this.value, false)">') ||
      !form[0].includes('<option value=' + selected + '</option>') ||
      form[0].split('selected').length !== 2 || /\bchecked\b|<\/tr>|callout|book-details/i.test(form[0]) ||
      filters.some(key => !form[0].includes('type="checkbox" name="' + key + '"'))) return null;
  const content = form[1].trim();
  const facts = { url: link.url, complete: true, rows: [] };
  if (content === noBooks)
    return limits[0] === '0' && summary.trim() === '<p class="callout"></p>' ? { ...facts, total: 0, empty: true } : null;

  const count = /^<p class="callout">Our inventory currently contains ([1-9]\d*) (match|matches) against your search criteria\.<br>/.exec(summary);
  if (!count || (count[1] === '1') !== (count[2] === 'match') || count[1] !== limits[0] || summary.split('callout').length !== 2 || /book-details|<tr|<h2/.test(summary) ||
      visible.includes('does not include any books') || !content.endsWith('</table>')) return null;
  if (content.split('/book-details/').length - 1 < Number(count[1]) ||
      content.split('<tr').length !== Number(count[1]) + 2) return null;
  const groups = content.split("<h2 style='padding-top: 8px; text-align: center;'>");
  if (groups.shift() !== '' || groups.length !== 1) return null;
  const [group] = groups;
  const title = /^([^<>]+)<\/h2> <a href='\/catalog\/\?title_id=\d+&all_for_title=1'>/.exec(group)?.[1];
  const rows = group.split(/<tr(?: class='article_table_alt'| )?>/);
  if (!title || rows.length < 3 || !rows.shift().endsWith("<table class='article_table' width=700> ") ||
      rows.shift().split("class='catalog_header'").length !== 8) return null;
  for (const row of rows) {
    const cells = row.split('<td ');
    if (cells.length !== 8 || cells[0] !== ' ' || row.split('</tr>').length !== 2 ||
        row.split('</td>').length !== 8 || /<tr|<h2|callout/.test(row.replace(/class="callout"><\/span>/g, ''))) return null;
    const match = /^class="catalog"><a href="\/book-details\/(\d+)\/([a-z0-9-]+)\/">#(\d+)<\/a><\/td> $/.exec(cells[2]);
    if (!match) return null;
    const listing = readListing(cells[4], cells[5], c);
    if (!listing) return null;
    const [, id, slug, issue] = match;
    const stem = title.toLowerCase().replace(/ +/g, '-') + '-' + issue + '-';
    if (!slug.startsWith(stem)) return null;
    const suffix = slug.slice(stem.length);
    const holder = /^(cgc|cbcs|pgx|psa)-(\d+)-(\d)-/.exec(suffix);
    if (holder && (holder[1].toUpperCase() !== listing.company ||
        holder[2] + '.' + holder[3] !== listing.numeric)) return null;
    const variant = /variant|edition|printing|cover [a-z]\b/i.test(row) ||
      !plainSlug(suffix, listing);
    facts.rows.push({ id, title, issue, variant, dollars: listing.dollars });
  }
  return { ...facts, total: Number(count[1]), empty: false };
}
