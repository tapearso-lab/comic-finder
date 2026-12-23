import { normalizeCriteria } from './criteria.mjs';
import { token } from './verification-wire.mjs';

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
  return {
    release: 'reeces-1a',
    plannerRevision: 'http-1b',
    async send({ method, path, body }, signal) {
      const headers = { Authorization: 'Bearer ' + tester };
      if (body) headers['Content-Type'] = 'application/json';
      const response = await fetch(endpoint + path, { method, headers, body: body || undefined,
        signal, credentials: 'omit', redirect: 'error', cache: 'no-store', referrerPolicy: 'no-referrer' });
      if (response.status !== 200 || response.headers.get('Content-Type') !== 'application/json')
        throw Error('unavailable');
      const reader = response.body.getReader();
      const buffer = new Uint8Array(2048);
      let size = 0;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        if (size + value.length > buffer.length) {
          reader.cancel().catch(() => {});
          throw Error('oversize');
        }
        buffer.set(value, size);
        size += value.length;
      }
      return { status: 200, body: new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size)) };
    },
    challenge(start, signal) {
      return new Promise((resolve, reject) => {
        signal.throwIfAborted();
        const frame = document.createElement('iframe');
        frame.title = 'Inventory verification security check';
        frame.referrerPolicy = 'no-referrer';
        frame.src = endpoint + '/challenge';
        frame.width = '100%';
        frame.height = '100';
        function finish(value) {
          window.removeEventListener('message', receive);
          signal.removeEventListener('abort', finish);
          frame.remove();
          if (token(value, 2048)) resolve(value);
          else reject(Error('challenge'));
        }
        function receive(event) {
          if (event.origin === endpoint && event.source === frame.contentWindow) finish(event.data);
        }
        frame.onload = () => frame.contentWindow?.postMessage(start, endpoint);
        frame.onerror = finish;
        window.addEventListener('message', receive);
        signal.addEventListener('abort', finish, { once: true });
        (field.ownerDocument.querySelector('#results-heading') ?? field).after(frame);
      });
    },
  };
}
