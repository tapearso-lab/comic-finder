import { exact, token } from './verification-wire.mjs';
import { daleSearch, highGradeSearch, reecesScope, superworldSearch } from './reeces-scope.mjs';

export function configuredGateway(config, page = location) {
  if (!config || !['TEST', 'BETA'].includes(config.dataset.stage) || config.dataset.origin !== page.origin ||
      page.protocol !== 'https:') return;
  const endpoint = config.content;
  if (!/^https:\/\/[a-z0-9.-]+$/.test(endpoint) || endpoint === page.origin) return;
  return endpoint;
}

export function browserGateway(criteria, config, page = location) {
  const endpoint = configuredGateway(config, page);
  if (endpoint && (reecesScope(criteria) || highGradeSearch(criteria) || superworldSearch(criteria) || daleSearch(criteria))) return transport(endpoint, config);
}

export function transport(endpoint, field, tester) {
  return {
    release: 'reeces-1a',
    plannerRevision: 'http-1c',
    async send({ method, path, body }, signal) {
      const headers = tester ? { Authorization: 'Bearer ' + tester } : {};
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
        frame.src = endpoint + '/challenge#interaction-v1';
        frame.hidden = true;
        frame.style.border = '0';
        frame.width = '100%';
        frame.height = '100';
        let fallback;
        function finish(value) {
          clearTimeout(fallback);
          frame.onload = null;
          window.removeEventListener('message', receive);
          signal.removeEventListener('abort', finish);
          frame.remove();
          if (token(value, 2048)) resolve(value);
          else reject(Error('challenge'));
        }
        function receive(event) {
          if (event.origin !== endpoint || event.source !== frame.contentWindow) return;
          if (exact(event.data, ['interactive']) && typeof event.data.interactive === 'boolean') {
            clearTimeout(fallback);
            frame.hidden = !event.data.interactive;
            return;
          }
          finish(event.data);
        }
        frame.onload = () => {
          // A pre-#088 Worker sends only terminal messages. Restore its visible frame on rollback.
          fallback = setTimeout(() => { frame.hidden = false; }, 250);
          frame.contentWindow?.postMessage(start, endpoint);
        };
        frame.onerror = finish;
        window.addEventListener('message', receive);
        signal.addEventListener('abort', finish, { once: true });
        const content = field.ownerDocument.querySelector('#result-content');
        if (content) content.before(frame);
        else field.after(frame);
      });
    },
  };
}
