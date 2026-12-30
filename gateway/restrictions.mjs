// Fixed codes only. Keep the first recognized signal plus the HTTP status.
// A match says what tripped the guard, not why the dealer sent it.
const guardedHeaders = ['retry-after', 'cf-mitigated', 'x-ratelimit-remaining', 'ratelimit-remaining'];
const common = [
  ['challenge-platform', /challenge-platform/i],
  ['access-denied', /access denied/i],
  ['too-many-requests', /too many requests/i],
  ['captcha-title', /<title>[^<]*captcha/i],
];
const additional = [
  ['recaptcha-marker', /g-recaptcha/i],
  ['turnstile-marker', /cf-turnstile/i],
  ['human-check', /verify you are human/i],
];

export function headerSignal(headers, ws) {
  if (ws) {
    const remaining = headers.get('x-ws-ratelimit-remaining');
    const ceiling = headers.get('x-ws-ratelimit-limit');
    if (remaining !== null || ceiling !== null) {
      if (remaining === '0') return 'ws-exhausted';
      if (!/^[1-9]\d*$/.test(remaining) || !/^[1-9]\d*$/.test(ceiling) ||
          !Number.isSafeInteger(Number(ceiling)) || Number(remaining) > Number(ceiling)) return 'ws-invalid';
    }
  }
  return guardedHeaders.find(key => headers.has(key));
}

export function contentSignal(text, ws) {
  const match = ([, pattern]) => pattern.test(text);
  return common.find(match)?.[0] ?? (ws ? additional.find(match)?.[0] : undefined);
}

const recognized = new Set([...guardedHeaders, 'ws-exhausted', 'ws-invalid',
  ...common.map(([key]) => key), ...additional.map(([key]) => key)]);

export function restriction(response) {
  const status = response?.status;
  if (!Number.isInteger(status) || status < 100 || status > 599)
    return { status: null, signal: 'invalid-status' };
  if (response.restricted !== undefined && response.restricted !== false)
    return { status, signal: recognized.has(response.signal) ? response.signal : 'restricted' };
  if ([401, 403, 407, 429, 503].includes(status)) return { status, signal: 'http-status' };
  if (response.remaining !== undefined) return { status, signal: 'remaining-feedback' };
  if (response.retryAfter !== undefined) return { status, signal: 'retry-feedback' };
}

export function validRestriction(status, signal) {
  if (signal === 'invalid-status') return status === null;
  return Number.isInteger(status) && status >= 100 && status <= 599 &&
    (recognized.has(signal) || ['restricted', 'http-status', 'remaining-feedback', 'retry-feedback'].includes(signal));
}
