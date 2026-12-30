import { superworldId, superworldSearch } from '../js/reeces-scope.mjs';
import { htmlLimits } from './configuration.mjs';
import { allowed } from './dispatch.mjs';

export const superworldEndpoint = 'https://www.superworldcomics.com/book-results/';

function filters(c) {
  const grader = c.certification === 'raw' ? '1' : { CGC: '2', CBCS: '4', PSA: '6' }[c.companies[0]] ?? '0';
  return { tp_grader_id: grader, min_grade_index: String(Number(c.gradeMin)), max_grade_index: String(Number(c.gradeMax)) };
}

export function superworldPolicy(link, c, active = false) {
  const enabled = active === true && (!c || superworldSearch(c));
  const parameters = {};
  if (link) {
    if (!superworldSearch(c) || link.kind !== 'nativeGet' || link.methodId !== 'custom')
      throw Error('invalid-route');
    const values = { title_starts_with: '', title_contains: c.title, issue_numbers: c.issue,
      publisher_id: '0', genre_id: '0', age_id: '0', ...filters(c), submit: 'Search' };
    for (const [name, value] of Object.entries(values)) parameters[name] = { accept: v => v === value };
    if (!allowed(link.url, superworldEndpoint, parameters)) throw Error('invalid-route');
  }
  return { dealerId: superworldId, method: 'html', methodId: 'custom', generation: 1,
    endpoint: superworldEndpoint, authorized: enabled, qualified: enabled, parameters,
    limits: { ...htmlLimits, search: 1 }, classify: classifySuperworld };
}

const heading = "<center> <h1><div id='loading' style='position:relative; visibility:visible'>Book Search Results</div></h1>";
const summary = count => `<p class='instructions'><b>${count} ${count === 1 ? 'item matches' : 'items match'} your search criteria. Showing results 1 - ${count}.&nbsp;&nbsp;<a href='#' class='showAllPages' id='showAllPages' onclick='pageChangeAllPages()'>Show All Items</a></b></p></b></p>`;
const empty = "<div class='notice-text'><p>We don't currently have any books that match your search criteria.<br>Please check back soon as we update our inventory daily!</p> <p><a href='/custom-search/'>Search for something else...</a></p></div>";
const rowStart = "<div class='item-row'>";
const sortMarker = '<!-- sorting and paging tools -->';

// Both controls independently echo the query in a different order from the GET.
// Compare inert text only. Never visit sort, paging, detail or purchase links.
function controls(block, n, query, positive) {
  const options = [
    ['NUM', 'DESC', 'Title & Issue'], ['GRADE_ID', 'ASC', 'Grade'],
    ['COMMENTS', 'ASC', 'Comments'], ['PROMO_PRICE', 'DESC', 'Price'],
  ].map(([key, order, label], i) =>
    `<option${i ? '' : ' selected'} value="${query}&sort_by=${key}&sort_order=${order}">${label}</option>`);
  const sort = `<select class="form-control" id="sortSelect${n}" onchange="sortChange(${n})"> ${options.join(' ')} </select>`;
  const pager = `<select class='form-control' id='pageSelect${n}' onchange='pageChange(${n})'> <option value='1'selected>1</option> <option value='-1'>All</option> </select>`;
  const radio = (checked, label) => `<label class="radio-inline"> <input type='radio' ${checked}name='sortradio${n}' onchange='sortChange(${n})'>${label} </label>`;
  const paging = positive ? "<div class='pagination-select'> <div class='text-label'>Page: </div> " +
    `<div class='pagination-dropdown'> ${pager} </div> </div> ` : '';
  return block === '<div class="sort-group"> <div class="sortby-dropdown"> <label for="sel1">Sort by:</label> ' +
    `${sort} </div> <div class="sort-order-selection"> ${radio('checked ', 'Ascending')} ` +
    `${radio('', 'Descending')} </div> ${paging}</div>`;
}

export function classifySuperworld(page, c) {
  if (!superworldSearch(c) || typeof page !== 'string' || !page.trimEnd().endsWith('</body></html>') ||
      page.split('</html>').length !== 2 || page.split('<title>Book Results</title>').length !== 2 ||
      /challenge-platform|access denied|too many requests|g-recaptcha|cf-turnstile|verify you are human/i.test(page)) return null;
  const parts = page.split('<main class="content">');
  if (parts.length !== 2 || parts[1].split('</main>').length !== 2) return null;
  const before = parts[0].toLowerCase();
  if (before.lastIndexOf('<!--') > before.lastIndexOf('-->') ||
      ['script', 'style', 'template', 'noscript'].some(tag =>
        before.lastIndexOf('<' + tag) > before.lastIndexOf('</' + tag + '>'))) return null;
  const main = parts[1].split('</main>')[0].replace(/\s+/g, ' ').trim();
  // The clear divider ends inventory. Unrelated popup and newsletter markup follows.
  const region = main.split('<div style="clear:both;"></div>');
  if (region.length !== 2 || /item-row|notice-text|item-title|instructions|sortSelect/i.test(region[1])) return null;
  const blocks = region[0].trimEnd().split(sortMarker);
  if (blocks.length !== 3 || /<template|<noscript|visibility:hidden|display:\s*none/i.test(region[0])) return null;
  const count = Number(/<p class='instructions'><b>([1-9]\d*) item/.exec(blocks[0])?.[1] ?? 0);
  const positive = count > 0;
  const intro = heading + (positive ? ' ' + summary(count) : '') +
    " </center> <script language='JavaScript'> document.all.loading.innerHTML = 'Loading...'; </script> ";
  if (blocks[0] !== intro) return null;
  const marker = positive ? rowStart : "<div class='notice-text'>";
  const offset = blocks[1].indexOf(marker);
  const finish = blocks[2].indexOf("<script language='JavaScript'> document.all.loading.innerHTML = 'Book Search Results';");
  if (offset < 0 || finish < 0 || !/^[^<>]*<\/script>$/.test(blocks[2].slice(finish + "<script language='JavaScript'>".length)) ||
      main.split("<div class='item-row").length !== count + 1 ||
      main.split("class='notice-text'").length !== (positive ? 1 : 2)) return null;
  const { tp_grader_id, min_grade_index, max_grade_index } = filters(c);
  const query = '/book-results/?category=Book Search Results&search=&want_list=&title_starts_with=&title_contains=' +
    c.title + '&issue_numbers=' + c.issue + '&publisher_id=0&genre_id=0&age_id=0' +
    `&min_grade_index=${min_grade_index}&max_grade_index=${max_grade_index}&tp_grader_id=${tp_grader_id}`;
  if (!controls(blocks[1].slice(0, offset).trim(), 1, query, positive) ||
      !controls(blocks[2].slice(0, finish).trim(), 2, query, positive)) return null;
  const result = blocks[1].slice(offset).trim();
  if (!positive) return result === empty ?
    { evidence: 'empty', count: 0, countComplete: true, fidelity: 'exact', omitted: [] } : null;

  const rows = result.split(/<div class='item-row(-alt)?'>/);
  if (rows.shift() !== '' || rows.length !== count * 2) return null;
  const ids = new Set();
  let exact = true;
  for (let i = 0; i < count; i++) {
    if (Boolean(rows[2 * i]) !== Boolean(i % 2)) return null;
    const listing = readListing(rows[2 * i + 1], c);
    if (!listing || ids.has(listing.id)) return null;
    ids.add(listing.id);
    if (!listing.exact) exact = false;
  }
  return { evidence: 'positive', count, countComplete: true, fidelity: exact ? 'exact' : 'partial', omitted: [] };
}

// Only observed Superworld labels. A numeric slab grade must agree with its label.
const gradeValues = new Map([
  ['G-', 1.8], ['VG-', 3.5], ['VG', 4], ['VG+', 4.5], ['VG/F', 5], ['F', 6],
  ['F+', 6.5], ['F/VF', 7], ['VF-', 7.5], ['VF', 8], ['VF+', 8.5], ['VF/NM', 9],
  ['NM-', 9.2], ['NM', 9.4], ['NM+', 9.6], ['Mint', 9.9],
]);

function matchesGrade(text, c) {
  const slab = /^(CGC|CBCS|PSA) (\d+\.\d) (.+)$/.exec(text);
  const grade = gradeValues.get(slab ? slab[3] : text);
  if (!grade || (slab && Number(slab[2]) !== grade)) return false;
  if (c.certification === 'raw' && slab) return false;
  if (c.certification === 'certified' && slab?.[1] !== c.companies[0]) return false;
  return (!c.gradeMin || grade >= Number(c.gradeMin)) && (!c.gradeMax || grade <= Number(c.gradeMax));
}

function readListing(row, c) {
  const fields = row.split("<div class='item-buy-offer'>");
  if (fields.length !== 2) return null;
  const parts = fields[0].split("<div class='item-title'>");
  if (parts.length !== 2) return null;
  const title = /^<a href='\/detail-page\/\?id=([1-9]\d*)'>([^<>]+) #(\d+)<\/a><\/div>/.exec(parts[1]);
  if (!title || title[3] !== c.issue || !title[2].toLowerCase().includes(c.title.toLowerCase())) return null;
  const id = title[1];
  const detail = '/detail-page/?id=' + id;
  const image = `<a href='${detail}'><img src='/images/catalog/${id}.jpg' alt='${title[2]} #${title[3]}' /></a>`;
  if (!['', image].some(content => parts[0] === `<div class='item-thumbnail-image'>${content}</div>`)) return null;

  const details = parts[1].slice(title[0].length).split("<div class='item-comments'>");
  if (details.length !== 2) return null;
  const grade = /^<div class='item-details'><div class='item-grade'><div class='item-grade-label'>Grade:<\/div><div class='item-grade-content'>([^<>]+)<\/div><\/div>$/.exec(details[0]);
  const comment = /^<div class='item-comments-label'>Comments:<\/div><div class='item-comments-content'>([^<>]*)<\/div><\/div><\/div>$/.exec(details[1].replaceAll('<br>', ' '));
  if (!grade || !matchesGrade(grade[1], c) || !comment) return null;
  const actions = `<div class='item-buyoffer-buttons'><p><a href='${detail}&buy=1' class='item-buy-now-button'>Buy Now!</a></p><p><a href='${detail}' class='item-offer-now-button'>Make Offer!</a></p></div></div></div>`;
  const price = /^<div class='item-price'>\$(?:\d+|\d{1,3}(?:,\d{3})+)\.\d{2}<\/div>/.exec(fields[1]);
  if (!price || fields[1].slice(price[0].length) !== actions) return null;
  const exact = title[2].toLowerCase() === c.title.toLowerCase() &&
    !/variant|edition|printing|cover [a-z]\b/i.test(comment[1]);
  return { id, exact };
}
