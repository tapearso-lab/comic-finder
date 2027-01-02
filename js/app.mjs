import { browserGateway, configuredGateway } from './browser-gateway.mjs';
import { companies, grades, normalizeCriteria } from './criteria.mjs';
import { generateSearch, loadDirectory } from './search.mjs';
import { describeCoverage, renderResults } from './view.mjs';
import { logger, beginRecording, activateRecording, beginSubmission, finishSubmission } from './logger.mjs';

beginRecording();
const form = document.querySelector('#search');
const controls = document.querySelector('#controls');
const companyControls = document.querySelector('#companies');
const error = document.querySelector('#error');
const status = document.querySelector('#status');
const summary = document.querySelector('#validation-summary');
const results = document.querySelector('#results');
const content = document.querySelector('#result-content');
const gradeMin = document.querySelector('#grade-min');
const gradeMax = document.querySelector('#grade-max');
let directory;
let validating = false;

const grid = document.querySelector('#graders');
const choices = ['Any grading company', ...companies].map((company, index) => {
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = index === 0 ? 'anyCompany' : 'company';
  input.value = company;
  input.defaultChecked = index === 0;
  const label = document.createElement('label');
  label.className = 'check';
  label.append(input, document.createTextNode(index ? company : 'Any company'));
  if (index) grid.append(label);
  else companyControls.insertBefore(label, grid);
  return input;
});
const [anyCompany, ...specificCompanies] = choices;
for (const select of [gradeMin, gradeMax]) {
  select.append(new Option('Select grade', ''));
  for (const [value, label] of [...grades].reverse()) select.append(new Option(`${value} — ${label}`, value));
}

function syncControls() {
  const certified = form.elements.certification.value === 'certified';
  companyControls.hidden = companyControls.disabled = !certified;
  const mode = form.elements.gradeMode.value;
  gradeMin.disabled = !['exact', 'min', 'range'].includes(mode);
  gradeMax.disabled = !['max', 'range'].includes(mode);
  document.querySelector('#grade-min-row').hidden = gradeMin.disabled;
  document.querySelector('#grade-max-row').hidden = gradeMax.disabled;
  document.querySelector('#grade-min-label').textContent = mode === 'exact' ? 'Exact grade' : 'Minimum grade';
}

const gatewayConfig = document.querySelector('meta[name="verification-gateway"]');
if (configuredGateway(gatewayConfig)) document.querySelector('#verification-notice').hidden = false;
let verification;
function clearResults() {
  verification?.abort();
  results.hidden = true;
  content.replaceChildren();
}

function readCriteria() {
  const data = new FormData(form);
  const input = {
    ...Object.fromEntries(data), companies: data.getAll('company'), includeForeign: data.has('foreign'),
  };
  return { ...normalizeCriteria(input), input };
}

function showValidation(errors = {}) {
  for (const input of form.querySelectorAll('[aria-invalid]')) {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    document.getElementById(`error-${input.name}`)?.remove();
  }
  for (const [name, message] of Object.entries(errors)) {
    const input = form.elements.namedItem(name);
    const label = input instanceof HTMLElement ? input.closest('label') : null;
    if (!label) continue;
    const feedback = document.createElement('p');
    feedback.id = `error-${name}`;
    feedback.className = 'field-error';
    feedback.textContent = message;
    label.after(feedback);
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', feedback.id);
  }
  validating = Object.keys(errors).length > 0;
  const message = validating ? 'Search not generated. Correct the highlighted fields.' : '';
  if (summary.textContent !== message) summary.textContent = message;
}

form.addEventListener('input', event => {
  if (event.target === anyCompany && anyCompany.checked) {
    for (const input of specificCompanies) input.checked = false;
  } else if (specificCompanies.includes(event.target)) {
    anyCompany.checked = !specificCompanies.some(input => input.checked);
  }
  if (!choices.some(input => input.checked)) anyCompany.checked = true;
  syncControls();
  clearResults();
  if (validating) showValidation(readCriteria().errors);
});

form.addEventListener('reset', () => {
  clearResults();
  showValidation();
  queueMicrotask(syncControls);
});

const expand = document.querySelector('#expand');
const heading = document.querySelector('#results-heading');

function syncExpansion() {
  expand.textContent = content.querySelector('details:not([open])') ? 'Expand all' : 'Collapse all';
}

content.addEventListener('toggle', syncExpansion, true);
expand.addEventListener('click', () => {
  const open = Boolean(content.querySelector('details:not([open])'));
  for (const detail of content.querySelectorAll('details')) detail.open = open;
  syncExpansion();
});
document.querySelector('#edit').addEventListener('click', () => {
  form.classList.add('editing');
  form.elements.title.focus({ preventScroll: true });
  form.scrollIntoView({ block: 'start' });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!directory) return;
  clearResults();
  const submittedAt = new Date().toISOString();
  const { errors, criteria, input } = readCriteria();
  beginSubmission();
  showValidation(errors);
  if (errors) {
    logger.emit('search.rejected');
    const valid = {};
    for (const key of ['title', 'issue', 'gradeMin', 'gradeMax', 'gradeMode', 'certification',
      'companies', 'priceMin', 'priceMax', 'includeForeign']) {
      if (!errors[key] && input[key] !== undefined) valid[key] = input[key];
    }
    finishSubmission({ submittedAt, state: 'validationRejected', criteria: valid, errors });
    const first = form.querySelector('[aria-invalid]') ?? summary;
    first.focus({ preventScroll: true });
    first.scrollIntoView({ block: 'center', behavior: 'instant' });
    return;
  }
  const start = performance.now();
  let result;
  try {
    result = generateSearch(criteria, directory);
  } catch {
    logger.emit('search.failed');
    finishSubmission({ submittedAt, criteria, state: 'planningFailed', generationMs: performance.now() - start });
    summary.textContent = 'Search could not be generated. Please try again.';
    return;
  }
  const generationMs = performance.now() - start;
  logger.emit('search.timing', { context: { durationMs: generationMs } });
  if (result.dealers.some(dealer => dealer.links.length && dealer.companyCoverage?.omitted?.length)) {
    logger.emit('search.fallback');
  }
  finishSubmission({ submittedAt, criteria, result, generationMs, state: 'planned' });
  verification = new AbortController();
  const gateway = browserGateway(result.requested, gatewayConfig);
  renderResults(content, result, { gateway, disabled: gatewayConfig?.dataset.stage === 'OFF', signal: verification.signal, started: start });
  form.classList.remove('editing');
  const { title, issue } = result.requested;
  document.querySelector('#query-title').textContent =
    [title, issue && '#' + issue].filter(Boolean).join(' ') || 'Search results';
  heading.textContent = describeCoverage(result);
  expand.hidden = !content.querySelector('details');
  syncExpansion();
  results.hidden = false;
  heading.focus({ preventScroll: true });
  form.closest('main').scrollIntoView({ block: 'start' });
});

let stage;
let last = performance.now();
function report(next) {
  const now = performance.now();
  if (stage) logger.emit('metadata.stage', { context: { stage, durationMs: now - last } });
  stage = next;
  last = now;
}

try {
  syncControls();
  logger.emit('settings.ready');
} catch {
  logger.emit('settings.failed');
  status.textContent = '';
  error.textContent = 'Search controls could not be initialized. Reload this page.';
  error.hidden = false;
}
if (error.hidden) try {
  directory = await loadDirectory(document.querySelector('meta[name="dealer-runtime-integrity"]')?.content, report);
  report();
  const count = directory.dealers.filter(dealer => dealer.enabled).length;
  document.querySelector('#dealer-count').textContent = count + (count === 1 ? ' active dealer' : ' active dealers');
  logger.emit('metadata.ready');
  controls.disabled = false;
  logger.emit('app.ready', { context: { durationMs: performance.now() } });
  status.textContent = '';
} catch {
  logger.emit('metadata.failed', { context: { stage, errorClass: stage === 'fetch' ? 'network-or-integrity' : 'invalid' } });
  status.textContent = '';
  error.textContent = 'Dealer configuration could not be loaded or does not match this app version. Check your connection or local server, then reload this page.';
  error.hidden = false;
}

// Let form activation observers run before initiating the writer import.
queueMicrotask(activateRecording);

document.querySelector('#activity').addEventListener('click', async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    const { openWorkspace } = await import('./activity/workspace.mjs');
    openWorkspace(form, button, directory?.dealers);
  } catch {
    status.textContent = 'Activity unavailable. Search still works. Reload to retry.';
  } finally { button.disabled = false; }
});
