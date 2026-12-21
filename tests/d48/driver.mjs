// OP7 synthetic fixture. No caller-supplied payloads, destinations or credentials.
const base = {
  apiVersion: 1, plannerRevision: 'planner-898e806',
  criteria: { title: 'Synthetic', issue: '', certification: 'any', companies: [],
    gradeMode: 'any', gradeMin: null, gradeMax: null, priceMin: null, priceMax: null, includeForeign: true },
};
const dealerId = 'reeces-rare-comics';
const probes = [
  ['/health', undefined, 200, { ok: true }],
  ['/v1/capabilities', undefined, 200,
    { release: 'd48-test-1', apiVersion: 1, plannerRevisions: [base.plannerRevision], suspended: true, dealers: [] }],
];
for (const [path, limit, fields] of [
  ['/v1/authorize', 8192, { start: 'S'.repeat(43), dealerIds: [dealerId], challenge: 'synthetic' }],
  ['/v1/verify', 4096, { grant: 'G'.repeat(43), dealerId, linkIndex: 0, linkDigest: '0'.repeat(64) }],
]) {
  const json = JSON.stringify({ ...base, ...fields });
  probes.push([path, '{', 400, { reason: 'invalid-request' }],
    [path, JSON.stringify({ ...base, ...fields, plannerRevision: 'stale' }), 409, { reason: 'incompatible-planner' }],
    [path, json.padEnd(limit - 1), 503, { reason: 'suspended' }],
    [path, json.padEnd(limit), 503, { reason: 'suspended' }],
    [path, json.padEnd(limit + 1), 413, { reason: 'request-too-large' }]);
}

const reply = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

// An upstream admission gate must charge both invocations BEFORE calling this Worker.
// The cutoff only limits time. It cannot prevent replay or count driver ingress.
export default {
  async fetch(request, env) {
    const close = Number(env?.CLOSE_MS);
    const now = Date.now();
    const match = /^https:\/\/driver\.invalid\/(0|[1-9][0-9]?)$/.exec(request.url);
    if (env?.STAGE !== 'TEST' || !Number.isSafeInteger(close) || close <= now || close - now > 60000 ||
        request.method !== 'GET' || request.body || !match || !probes[match[1]]) return reply(403);
    const [path, body, status, expected] = probes[match[1]];
    try {
      const result = await env.TARGET.fetch(new Request('https://test.invalid' + path,
        { method: body === undefined ? 'GET' : 'POST', body, redirect: 'manual' }));
      if (result.status !== status || result.headers.get('Cache-Control') !== 'no-store' ||
          result.headers.get('Content-Type') !== 'application/json' || result.headers.has('Access-Control-Allow-Origin') ||
          result.headers.has('Set-Cookie') || await result.text() !== JSON.stringify(expected)) return reply(502);
      return reply(204);
    } catch { return reply(502); }
  },
};
