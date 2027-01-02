import { daleId } from './reeces-scope.mjs';
import { eligibleDealer, verifyDealers } from './verification.mjs';
import { recordAction } from './logger.mjs';
import { affiliateNotice, operationalNotes, linkLimitations } from './disclosures.mjs';

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function appendList(parent, title, items) {
  if (!items.length) return;
  const list = element('ul');
  for (const item of items) list.append(element('li', item));
  parent.append(element('h4', title), list);
}

export function describeCoverage(result) {
  const dealers = result.dealers.filter(dealer => dealer.links.length);
  const total = result.dealers.length;
  const links = dealers.reduce((sum, dealer) => sum + dealer.links.length, 0);
  const coverage = dealers.length === total ? total : dealers.length + ' of ' + total;
  return links + (links === 1 ? ' search link' : ' search links') +
    ' · ' + coverage + (total === 1 ? ' dealer' : ' dealers');
}

export function describeRequest(request) {
  const parts = [];
  if (request.title) parts.push(request.title);
  if (request.issue) parts.push(`Issue ${request.issue}`);
  if (request.certification === 'raw') parts.push('Raw only');
  if (request.certification === 'certified') {
    parts.push(request.companies.length ? request.companies.join(' or ') : 'Certified only, any company');
  }
  if (request.gradeMin !== null && request.gradeMax !== null) {
    parts.push(request.gradeMin === request.gradeMax ? `Grade ${request.gradeMin}` : `Grade ${request.gradeMin}–${request.gradeMax}`);
  } else if (request.gradeMin !== null) parts.push(`Grade ≥ ${request.gradeMin}`);
  else if (request.gradeMax !== null) parts.push(`Grade ≤ ${request.gradeMax}`);
  if (request.priceMin !== null) parts.push(`Price ≥ $${request.priceMin} USD`);
  if (request.priceMax !== null) parts.push(`Price ≤ $${request.priceMax} USD`);
  if (typeof request.includeForeign === 'boolean') parts.push(request.includeForeign ? 'Include foreign editions' : 'Exclude foreign editions');
  return parts.join(' · ');
}

export async function copyExact(url, clipboard = globalThis.navigator?.clipboard) {
  if (!clipboard) return false;
  try {
    await clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

function limitationLine(prefix, limits) {
  const line = element('p', [prefix, ...limits].join(' · '));
  line.className = 'limitation';
  return line;
}

function showLink(link, destination, limits) {
  const section = element('section');
  section.append(element('h4', link.label), element('p', 'Native dealer search'));
  if (limits.length) section.append(limitationLine('Native link', limits));
  const notice = affiliateNotice(link);
  if (notice) section.append(element('p', notice));
  const open = element('a', 'Open Search');
  open.className = 'button';
  open.href = link.url;
  open.target = '_blank';
  open.addEventListener('click', () => recordAction(link, 'openInvoked'));
  open.addEventListener('auxclick', event => {
    if (event.button === 1) recordAction(link, 'openInvoked');
  });
  open.rel = 'noopener noreferrer';
  const copy = element('button', 'Copy URL');
  copy.type = 'button';
  copy.className = 'secondary';
  const actions = element('div');
  actions.className = 'actions';
  for (const action of [open, copy]) action.setAttribute('aria-label', action.textContent + ' — ' + destination);
  actions.append(open, copy);

  const status = element('p');
  status.setAttribute('role', 'status');
  const manual = element('label', 'Exact URL for manual copying');
  manual.hidden = true;
  const urlField = element('textarea');
  urlField.readOnly = true;
  urlField.rows = 3;
  urlField.value = link.url;
  manual.append(urlField);
  copy.addEventListener('click', async () => {
    const copied = await copyExact(link.url);
    recordAction(link, copied ? 'copySucceeded' : 'manualCopyOffered');
    manual.hidden = copied;
    status.textContent = copied ? 'URL copied.' : 'Clipboard unavailable. Select and copy this URL.';
    if (!copied) {
      urlField.focus();
      urlField.select();
    }
  });

  section.append(actions, status, manual);
  const assessments = [
    ['Unenforced', link.unenforced], ['Approximate', link.approximate],
    ['Sent · filtering not fully verified', link.incomplete],
    ['Sent · matching listings observed', link.observed ?? []],
  ];
  const notes = operationalNotes(link);
  const detail = element('details');
  const heading = notes.length ? 'Search details and dealer notes' : 'Search details';
  const toggle = element('summary');
  toggle.append(element('span', heading + ' — ' + destination));
  detail.append(toggle);
  appendList(detail, 'Applied in the supported scope', link.applied);
  for (const [title, items] of assessments) appendList(detail, title, items);
  appendList(detail, 'Dealer notes', notes);
  if (detail.childElementCount > 1) section.append(detail);
  return section;
}

export const compareDealerNames = new Intl.Collator('en', { sensitivity: 'base' }).compare;

const statuses = {
  'exact-positive': 'Verified matches',
  'potential-positive': 'Potential matches',
  'confirmed-zero': '0 results',
  partial: 'Partial check · Inventory uncertain',
  unverified: 'Verification unavailable',
};

function verificationLabel({ outcome, partial, matching, potential }, raw) {
  if (!outcome.endsWith('-positive')) return statuses[outcome];
  if (raw) {
    const count = matching ?? potential;
    const total = count ? count + (count === '1' ? ' result' : ' results') : 'results';
    return 'Dealer reported ' + total + ' · Raw grade filtering not fully supported';
  }
  const parts = [];
  if (matching) parts.push(matching + ' matching ' + (matching === '1' ? 'listing' : 'listings'));
  else if (outcome === 'exact-positive') parts.push(statuses[outcome]);
  if (potential) parts.push(potential + ' potential ' + (potential === '1' ? 'match' : 'matches'));
  else if (outcome === 'potential-positive') parts.push(statuses[outcome]);
  if (partial) parts.push('Partial coverage');
  return parts.join(' · ');
}

function inventoryGroup(value) {
  if (value.dealerZero || value.outcome === 'confirmed-zero') return 'zero';
  if (value.outcome === 'exact-positive') return 'matches';
  if (value.outcome === 'potential-positive') return 'potential';
  return 'direct';
}

// Move existing nodes only once, after all checks settle and outside keyboard interaction.
function groupResults(cards, signal) {
  if (signal?.aborted || !cards.parentNode) return;
  if (cards.contains(cards.ownerDocument.activeElement)) {
    cards.addEventListener('focusout', function leave(event) {
      if (cards.contains(event.relatedTarget)) return;
      cards.removeEventListener('focusout', leave);
      queueMicrotask(() => groupResults(cards, signal));
    }, { signal });
    return;
  }
  const rows = [...cards.children];
  const labels = { matches: 'Matches', potential: 'Potential Matches', direct: 'Check Directly', zero: 'No Results' };
  for (const [key, label] of Object.entries(labels)) {
    const members = rows.filter(row => (row.dataset.group || 'direct') === key);
    if (!members.length) continue;
    const group = element('div');
    group.dataset.group = key;
    group.className = 'result-group';
    group.append(element('h2', label), ...members);
    cards.append(group);
  }
}

export function renderResults(container, result, { gateway, disabled, signal, started } = {}) {
  const checks = new Map();

  const summary = element('p');
  // The heading already identifies the title and issue.
  summary.textContent = describeRequest({ ...result.requested, title: '', issue: '' });
  const cards = element('div');
  cards.className = 'dealer-cards';
  container.replaceChildren(summary, cards);
  if (!result.dealers.length) container.append(element('p', 'No enabled search adapter is available.'));
  // Sort a copy so capture order and the original link objects survive rendering.
  for (const dealer of [...result.dealers].sort((a, b) => compareDealerNames(a.dealerName, b.dealerName))) {
    const card = element('article');
    card.append(element('h3', dealer.dealerName));
    const eligible = eligibleDealer(dealer);
    const limits = dealer.links.map(link => linkLimitations(link, dealer, result.requested));
    const shared = limits[0]?.filter(label => limits.every(list => list.includes(label))) ?? [];
    const nativeOnly = !eligible || (!gateway && dealer.dealerId !== 'reeces-rare-comics');
    const preview = limitationLine(nativeOnly ? 'Link only' : 'Native link', shared);
    if (eligible) {
      const status = element('p', gateway ? 'Checking inventory…' : disabled ? 'Verification off' : statuses.unverified);
      status.setAttribute('role', 'status');
      status.className = 'verification';
      const reece = dealer.dealerId === 'reeces-rare-comics';
      if (reece) card.append(status);

      if (gateway) checks.set(dealer, (verification, advertised) => {
        if (signal.aborted) return;
        card.dataset.group = inventoryGroup(verification);
        if (!reece) {
          if (verification.outcome === 'unverified' && !advertised) {
            preview.textContent = ['Link only', ...shared].join(' · ');
            card.firstChild.after(preview);
            return;
          }
          const dale = dealer.dealerId === daleId;
          if (dale && (verification.dealerZero || verification.outcome === 'confirmed-zero'))
            status.textContent = '0 results';
          else if (dale && verification.outcome === 'potential-positive' && !verification.potential)
            status.textContent = 'Potential inventory available';
          else status.textContent = verification.dealerZero ? 'Dealer reported 0 results · Partial coverage' :
            verificationLabel(verification, false);
          card.firstChild.after(status);
          return;
        }
        const zero = verification.outcome === 'confirmed-zero' || verification.dealerZero;
        const raw = result.requested.certification === 'raw';
        status.textContent = zero ? statuses['confirmed-zero'] : verificationLabel(verification, raw);
        if (zero || (raw && verification.outcome.endsWith('-positive'))) {
          // Keep the original actions and copy fallback. Preserve assessments in the plan.
          for (const line of card.querySelectorAll('.limitation')) line.remove();
          if (zero) {
            for (const detail of card.querySelectorAll('details')) {
              if (detail.contains(detail.ownerDocument.activeElement))
                detail.closest('section').querySelector('a').focus({ preventScroll: true });
              detail.remove();
            }
          }
        }
      });
    }
    if (dealer.status === 'unavailable') {
      card.append(element('p', dealer.reason));
      if (dealer.unenforced?.length) {
        const detail = element('details');
        detail.append(element('summary', 'Search limitations'));
        appendList(detail, 'Unenforced', dealer.unenforced);
        card.append(detail);
      }
    }
    if (dealer.links.length && (nativeOnly || shared.length)) card.append(preview);
    for (const [index, link] of dealer.links.entries()) {
      const destination = dealer.links.length > 1 ? dealer.dealerName + ' · ' + link.label : dealer.dealerName;
      card.append(showLink(link, destination, limits[index].filter(label => !shared.includes(label))));
    }
    cards.append(card);
  }
  if (checks.size) return Promise.resolve().then(() => verifyDealers([...checks.keys()],
    result.requested, gateway, signal, (dealer, value, advertised) => checks.get(dealer)(value, advertised), started))
    .then(() => groupResults(cards, signal));
  groupResults(cards, signal);
}
