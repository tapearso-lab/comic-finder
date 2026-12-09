import { logger } from './logger.mjs';
import { companies, grades, normalizeCriteria } from './criteria.mjs';
import { generateSearch, loadDirectory } from './search.mjs';
import { renderResults } from './view.mjs';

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

const choices = ['Any grading company', ...companies].map((company, index) => {
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = index === 0 ? 'anyCompany' : 'company';
  input.value = company;
  input.defaultChecked = index === 0;
  const label = document.createElement('label');
  label.className = 'check';
  label.append(input, document.createTextNode(company));
  companyControls.append(label);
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

function clearResults() {
  results.hidden = true;
  content.replaceChildren();
}

function readCriteria() {
  const data = new FormData(form);
  return normalizeCriteria({
    ...Object.fromEntries(data), companies: data.getAll('company'), includeForeign: data.has('foreign'),
  });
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

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!directory) return;
  clearResults();
  const { errors, criteria } = readCriteria();
  showValidation(errors);
  if (errors) {
    const first = form.querySelector('[aria-invalid]') ?? summary;
    first.focus({ preventScroll: true });
    first.scrollIntoView({ block: 'center', behavior: 'instant' });
    return;
  }
  const result = generateSearch(criteria, directory);
  renderResults(content, result);
  results.hidden = false;
  document.querySelector('#results-heading').focus();
});

syncControls();
try {
  directory = await loadDirectory(document.querySelector('meta[name="dealer-runtime-integrity"]')?.content);
  logger.emit('metadata.ready');
  controls.disabled = false;
  logger.emit('app.ready');
  status.textContent = '';
} catch {
  logger.emit('metadata.failed');
  status.textContent = '';
  error.textContent = 'Dealer configuration could not be loaded or does not match this app version. Check your connection or local server, then reload this page.';
  error.hidden = false;
}
