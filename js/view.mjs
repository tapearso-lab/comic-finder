import { recordAction } from './logger.mjs';
import { operationalNotes } from './disclosures.mjs';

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
  parts.push(request.includeForeign ? 'Include foreign editions' : 'Exclude foreign editions');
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
  appendList(section, 'Applied in the supported scope', link.applied);
  appendList(section, 'Sent · matching listings observed', link.observed ?? []);
  appendList(section, 'Sent · filtering not fully verified', link.incomplete);
  appendList(section, 'Approximate', link.approximate);
  appendList(section, 'Unenforced', link.unenforced);
  appendList(section, 'Dealer notes', operationalNotes(link));
  return section;
}

export function renderResults(container, result) {
  const summary = element('p');
  summary.append(element('strong', 'Requested '), document.createTextNode(describeRequest(result.requested)));
  container.replaceChildren(summary);
  if (!result.dealers.length) container.append(element('p', 'No enabled search adapter is available.'));
  for (const dealer of result.dealers) {
    const card = element('article');
    card.append(element('h3', dealer.dealerName));
    if (dealer.status === 'unavailable') {
      card.append(element('p', dealer.reason));
      appendList(card, 'Unenforced', dealer.unenforced ?? []);
    }
    for (const link of dealer.links) card.append(showLink(link));
    container.append(card);
  }
}
