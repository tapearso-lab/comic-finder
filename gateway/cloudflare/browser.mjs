import { readBody } from '../http.mjs';

// The widget runs on an isolated origin. It receives only the opaque start.
export function frame(env) {
  const origin = env.GATEWAY_ORIGIN === undefined ? env.TEST_ORIGIN : env.APP_ORIGIN;
  return new Response(`<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><div id="check"></div>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"></script>
<script>
const host = '${origin}';
const send = value => parent.postMessage(value, host);
// Older parents interpret every message as a final token or failure.
const present = interactive => {
  if (location.hash === '#interaction-v1') send({ interactive });
};
addEventListener('message', event => {
  if (event.origin !== host || event.source !== parent || typeof event.data !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(event.data)) return;
  try {
    present(false); // Acknowledge presentation support before rendering.
    turnstile.render('#check', { sitekey: '${env.SITE_KEY}', action: 'reeces', cData: event.data,
      appearance: 'interaction-only',
      'before-interactive-callback': () => present(true),
      'after-interactive-callback': () => present(false),
      retry: 'never', 'refresh-expired': 'never', 'refresh-timeout': 'never', size: 'flexible',
      callback: send, 'error-callback': () => send(null), 'expired-callback': () => send(null),
      'timeout-callback': () => send(null) });
  } catch { send(null); }
}, { once: true });
</script>`, { headers: { 'Content-Type': 'text/html;charset=UTF-8', 'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': 'frame-ancestors ' + origin } });
}

export async function siteverify(env, { challenge, start, signal }, request = fetch) {
  const response = await request('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', redirect: 'manual', signal,
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: challenge }),
  });
  if (response.status !== 200) throw Error('validation');
  const result = JSON.parse(await readBody(response, 4096));
  return { valid: result.success === true && result.hostname === new URL(env.GATEWAY_ORIGIN ?? env.TEST_GATEWAY).hostname &&
    result.action === 'reeces' && result.cdata === start };
}
