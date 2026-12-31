import { daleId } from './reeces-scope.mjs';
import { eligibleDealer, verifyDealers } from './verification.mjs';
import { recordAction } from './logger.mjs';
import { affiliateNotice, operationalNotes, operationalHighlights } from './disclosures.mjs';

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

function showLink(link) {
  const section = element('section');
  section.append(element('h4', link.label), element('p', 'Native dealer search'));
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
  for (const [title, items] of assessments) {
    if (!items.length) continue;
    const line = element('p');
    line.className = 'limitation';
    line.append(element('strong', title), ' · ', items.join(' · '));
    section.append(line);
  }
  const notes = operationalNotes(link);
  if (notes.length) {
    const preview = element('p', operationalHighlights(link).join(' '));
    preview.className = 'cautions';
    section.append(preview);
  }
  const detail = element('details');
  const heading = notes.length ? 'Search details and dealer notes' : 'Search details';
  detail.append(element('summary', heading));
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
  if (matching) parts.push(matching + ' matching ' + (matching === '1' ? 'listing' : 'listings') + ' reported');
  else if (outcome === 'exact-positive') parts.push(statuses[outcome]);
  if (potential) parts.push(potential + ' potential ' + (potential === '1' ? 'match' : 'matches') + ' reported');
  else if (outcome === 'potential-positive') parts.push(statuses[outcome]);
  if (partial) parts.push('Partial coverage');
  return parts.join(' · ');
}

export function renderResults(container, result, { gateway, disabled, signal, started } = {}) {
  const checks = new Map();

  const summary = element('p');
  summary.append(element('strong', 'Requested '), document.createTextNode(describeRequest(result.requested)));
  const cards = element('div');
  cards.className = 'dealer-cards';
  container.replaceChildren(summary, cards);
  if (!result.dealers.length) container.append(element('p', 'No enabled search adapter is available.'));
  // Sort a copy so capture order and the original link objects survive rendering.
  for (const dealer of [...result.dealers].sort((a, b) => compareDealerNames(a.dealerName, b.dealerName))) {
    const card = element('article');
    card.append(element('h3', dealer.dealerName));
    if (eligibleDealer(dealer)) {
      const status = element('p', gateway ? 'Checking inventory…' : disabled ? 'Verification off' : statuses.unverified);
      status.setAttribute('role', 'status');
      status.className = 'verification';
      const reece = dealer.dealerId === 'reeces-rare-comics';
      if (reece) card.append(status);
      if (gateway) checks.set(dealer, (verification, advertised) => {
        if (signal.aborted) return;
        if (!reece) {
          if (verification.outcome === 'unverified' && !advertised) return;
          const dale = dealer.dealerId === daleId;
          if (dale && (verification.dealerZero || verification.outcome === 'confirmed-zero'))
            status.textContent = '0 results for this keyword search · Inventory uncertain';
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
          for (const line of card.querySelectorAll('.limitation, .cautions')) line.remove();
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
      appendList(card, 'Unenforced', dealer.unenforced ?? []);
    }
    for (const link of dealer.links) card.append(showLink(link));
    cards.append(card);
  }
  if (checks.size) return Promise.resolve().then(() => verifyDealers([...checks.keys()],
    result.requested, gateway, signal, (dealer, value, advertised) => checks.get(dealer)(value, advertised), started));
}
