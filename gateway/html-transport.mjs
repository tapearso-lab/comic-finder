// All inventory routes share bounded, credential-free transport.
import { superworldEndpoint } from './superworld.mjs';
import { highGradeEndpoint } from './high-grade.mjs';

export function htmlTransport(link, endpoint, signal, request) {
  return async ({ url, deadline, maxBytes }) => {
    if (url !== link.url || !url.startsWith(endpoint + '?') || deadline <= Date.now())
      throw Error('invalid-dispatch');
    const timer = AbortSignal.timeout(Math.max(0, deadline - Date.now()));
    const stop = signal ? AbortSignal.any([signal, timer]) : timer;
    stop.throwIfAborted();
    const response = await request(url, { method: 'GET', redirect: 'manual', credentials: 'omit',
      headers: { 'Accept-Encoding': 'identity' }, signal: stop });
    const { headers, status, body } = response;
    const ws = endpoint === highGradeEndpoint || endpoint === superworldEndpoint;
    const remaining = headers.get('x-ws-ratelimit-remaining');
    const ceiling = headers.get('x-ws-ratelimit-limit');
    const restricted = (ws && (remaining !== null || ceiling !== null) &&
      (!/^[1-9]\d*$/.test(remaining) || !/^[1-9]\d*$/.test(ceiling) ||
        !Number.isSafeInteger(Number(ceiling)) || Number(remaining) > Number(ceiling))) ||
      headers.has('retry-after') || headers.has('cf-mitigated') ||
      headers.has('x-ratelimit-remaining') || headers.has('ratelimit-remaining');
    if (restricted || status !== 200 || !body || headers.has('content-range') ||
        !/^text\/html(?:;\s*charset=["']?utf-8["']?)?$/i.test(headers.get('content-type')) ||
        !/^identity$/i.test(headers.get('content-encoding') ?? 'identity')) {
      await body?.cancel().catch(() => {});
      return { status, restricted };
    }
    // Identity encoding makes both payload limits observable with one byte counter.
    const buffer = new Uint8Array(maxBytes);
    let size = 0;
    for await (const chunk of body) {
      stop.throwIfAborted();
      if (size + chunk.length > maxBytes) return { status, complete: false };
      buffer.set(chunk, size);
      size += chunk.length;
    }
    stop.throwIfAborted();
    if (headers.has('content-length') && headers.get('content-length') !== String(size))
      return { status, complete: false };
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size));
    if (/challenge-platform|access denied|too many requests|<title>[^<]*captcha/i.test(text) ||
        (ws && /g-recaptcha|cf-turnstile|verify you are human/i.test(text)))
      return { status, restricted: true };
    return { status, complete: true, body: text, transferred: size, decoded: size };
  };
}
