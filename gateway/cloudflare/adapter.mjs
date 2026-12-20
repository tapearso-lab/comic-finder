import { createGateway } from '../core.mjs';
import { loadPlanner } from '../contracts.mjs';

const pin = 'sha256-E/r/GSBTIeNZc7I5UKEjL93blJ8O5lAuV+a1Erji0kU=';
const response = (status, body) => new Response(body, {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});
const invalid = () => response(400, '{"reason":"invalid-request"}');

async function readBody(request, limit) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const bytes = new Uint8Array(limit);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.byteLength > limit) {
      reader.cancel().catch(() => {});
      return null;
    }
    bytes.set(value, size);
    size += value.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes.subarray(0, size));
}

export function testWorker(directory) {
  let handle;
  return {
    async fetch(request, env) {
      try {
        if (env?.STAGE !== 'TEST') return response(403, '{"reason":"denied"}');
        const { method, url, headers } = request;
        const { pathname: path, protocol } = new URL(url);
        if (protocol !== 'https:' || /[?#]/.test(url) || headers.has('Content-Encoding')) return invalid();
        let body = '';
        if (method === 'POST') {
          const limit = path === '/v1/authorize' ? 8192 : path === '/v1/verify' ? 4096 : 0;
          if (!limit) return invalid();
          try { body = await readBody(request, limit); } catch { return invalid(); }
          if (body === null) return response(413, '{"reason":"request-too-large"}');
        } else if (method !== 'GET' || request.body) return invalid();

        // Cache only a completed immutable package. Never share in-flight request I/O.
        if (!handle) {
          const planner = await loadPlanner('planner-898e806', directory, pin);
          handle = createGateway({ release: 'd48-test-1', planners: [planner] });
        }
        const result = await handle({ method, path, body });
        return response(result.status, result.body);
      } catch {
        return response(503, '{"reason":"unavailable"}');
      }
    },
  };
}
