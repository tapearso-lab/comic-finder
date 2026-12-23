import { normalizeCriteria } from './criteria.mjs';
import { transport } from './browser-gateway.mjs';

// Only the disposable TEST shell supplies this field, outside the search form.
const approved = JSON.stringify(normalizeCriteria({ title: 'Action Comics', issue: '520' }).criteria);
export function testGateway(criteria, field = document.querySelector('#reeces-test'), page = location) {
  if (!field || field.type !== 'password' || field.form || field.dataset.stage !== 'TEST' ||
      field.dataset.origin !== page.origin || page.protocol !== 'https:' ||
      JSON.stringify(criteria) !== approved || !/^[a-f0-9]{64}$/.test(field.value)) return;
  const endpoint = field.dataset.gateway;
  if (!/^https:\/\/[a-z0-9.-]+$/.test(endpoint) || endpoint === page.origin) return;
  const tester = field.value;
  field.value = '';
  return transport(endpoint, field, tester);
}
