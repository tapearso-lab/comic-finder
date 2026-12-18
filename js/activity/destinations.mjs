// Reviewed native routes and ordered query vocabulary. Values must match the trusted planner.
const routes = new Map([
  ['reeces-rare-comics/advanced', ['https://reececomics.com/search',
    'title issue_number publisher signature_series page_quality condition_min condition_max price_min price_max since pedigree grading_company[]']],
  ['dale-roberts-comics/advanced', ['https://www.dalerobertscomics.com/advanced-search',
    'q title publisher age label condition condition_max pedigree price price_max genre']],
  ['high-grade-comics/advanced', ['https://www.highgradecomics.com/search-results/',
    'dynamic title_starts_with title_contains issue_numbers publisher_id genre_id age_id pedigree_id tp_grader_id min_grade_index max_grade_index min_price max_price location_id submit']],
  ['qualitycomix/advanced', ['https://www.qualitycomix.com/comics/search',
    'title min_issue max_issue grading_company min_comic_grade_id max_comic_grade_id comic_pedigree_id comic_title_publisher_id min_price max_price restored']],
  ['superworld-comics/custom', ['https://www.superworldcomics.com/book-results/',
    'title_starts_with title_contains issue_numbers publisher_id genre_id age_id tp_grader_id min_grade_index max_grade_index submit']],
  ['mycomicshop/advanced', ['https://www.mycomicshop.com/search',
    'isadvanced q pl minyr maxyr asm minprc tpg ss ssq mingr maxgr ped TVGroupID diamondid AffID']],
  ['comicconnect/advanced', ['https://www.comicconnect.com/browse/',
    'filtertype title issue comments publisher_id genre creator pedigree min_grade max_grade listing_type grader button advanced_search_on']],
  ['comiclink/exchange', ['https://clinkexchange.com/search_adv.asp',
    'all TITLE TITLEOPT ISSUE Condition ConditionTo CensusRank SearchPageQuality Pedigree publisher PRICEF PRICET issue_year_from issue_year_to DESCRIPTION DESCRIPTIONOPT SearchRemarks SearchCGC EXCLUDE CATEGORIES WCATEGORIES SORT _where_forsale _where_auctions x y where_forsale CGC_CBCS CGC CBCS']],
  ['comiclink/auction', ['https://www.comiclink.com/search_adv.asp',
    'all TITLE TITLEOPT ISSUE Condition ConditionTo CensusRank SearchPageQuality Pedigree publisher PRICEF PRICET issue_year_from issue_year_to DESCRIPTION DESCRIPTIONOPT SearchRemarks SearchCGC EXCLUDE CATEGORIES WCATEGORIES SORT _where_auctions x y where_auctions CGC_CBCS CGC CBCS']],
  ['worldwide-comics/advanced', ['https://www.wwcomics.com/comic_search_results.asp',
    'customSearch sortOrder era txtsearchParamMan pedigree txtsearchParamTxt txtsearchParamType genre issue btnSearch prodnameplural grade cgc prodStatus txtPriceStart txtPriceEnd PAGE PageSize sortBy']],
  ['heritage-auctions/current-auctions', ['https://comics.ha.com/c/search/results.zx',
    'term si live_state curr_bid dept dept_child service mode page ic comic_grade ic4']],
  ['hipcomic/marketplace-search', ['https://www.hipcomic.com/search',
    'keywords details_certification listing_type price_min price_max details_grade']],
  ['wtc-comics/basic', ['https://wtccomics.com/search',
    'q options[prefix] filter.v.availability filter.v.price.gte filter.v.price.lte sort_by filter.p.m.dpl.grade filter.p.m.dpl.professional_grader']],
  ['wtc-comics/catalog', ['https://wtccomics.com/collections/all',
    'filter.v.availability filter.v.price.gte filter.v.price.lte filter.p.m.dpl.grade filter.p.m.dpl.professional_grader']],
]);

for (const [key, [route, keys]] of routes) routes.set(key, [route, new Set(keys.split(' '))]);

export function destination(dealerId, link, expected) {
  try {
    const rule = routes.get(dealerId + '/' + link.methodId);
    if (!rule || !expected || link.methodId !== expected.methodId) return;
    const [route, keys] = rule;
    const source = new URL(link.url);
    if (source.username || source.password || source.origin + source.pathname !== route) return;
    const parameters = new URLSearchParams();
    for (const [key, value] of source.searchParams) {
      if (!keys.has(key)) continue;
      if (value.length > 1024 || /(?:[a-z]+:\/\/|@|(?:token|secret|password|session|api.key|account)\s*=|[\x00-\x1f])/i.test(value)) return;
      parameters.append(key, value);
    }
    const rebuilt = new URL(route);
    rebuilt.search = parameters.toString();
    if (dealerId === 'hipcomic') {
      rebuilt.search = rebuilt.search.replace(/([?&]details_grade=)[^&]+/, field => field.replaceAll('%2C', ','));
    }
    if (rebuilt.href === expected.url) return rebuilt.href;
  } catch { /* An unrecognized destination is omitted from history. */ }
}
