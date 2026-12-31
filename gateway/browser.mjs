import { highGradeId } from './high-grade.mjs';
import { deployment } from './configuration.mjs';
import { daleId, daleSearch, highGradeSearch, reecesScope, superworldId, superworldSearch } from '../js/reeces-scope.mjs';
import { digest, parseRequest } from './contracts.mjs';
import { readBody } from './http.mjs';
import { normalizeCriteria } from '../js/criteria.mjs';
import { searches } from './reeces-cases.mjs';

const denied = () => new Response(null, { status: 403 });
const origin = value => /^https:\/\/[a-z0-9.-]+$/.test(value) && new URL(value).origin === value;
export const criteria = normalizeCriteria(searches[0]).criteria;

export function permitted(envelope, normal = false, highGrade = false, superworld = false, dale = false) {
  const data = parseRequest(envelope);
  if (!data) return false;
  if (data.path === '/v1/capabilities') return true;
  if (data.plannerRevision !== 'http-1c' || (!data.dealerIds && data.linkIndex !== 0)) return false;
  const ids = data.dealerIds ?? [data.dealerId];
  if (!normal) return ids.length === 1 && ids[0] === 'reeces-rare-comics' &&
    JSON.stringify(data.criteria) === JSON.stringify(criteria);
  return ids.every(id => (id === 'reeces-rare-comics' && reecesScope(data.criteria)) ||
    (id === highGradeId && highGrade === true && highGradeSearch(data.criteria)) ||
    (id === daleId && dale === true && daleSearch(data.criteria)) ||
    (id === superworldId && superworld === true && superworldSearch(data.criteria)));
}

// Receive only the provider-authenticated client address at direct edge ingress.
// The writer sees a stable opaque input for its existing daily rotation and overlap.
export async function clientIdentity(address, secret) {
  if (!/^[a-f0-9]{64}$/.test(secret) || typeof address !== 'string') throw Error('identity');
  let host;
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(address)) {
    host = new URL('https://' + address).hostname;
    if (host !== address) throw Error('address');
  } else {
    if (!/^[a-f0-9:.]{2,45}$/i.test(address) || !address.includes(':')) throw Error('address');
    host = new URL('https://[' + address + ']').hostname;
  }
  const utf8 = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', utf8.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, utf8.encode(host));
  return btoa(String.fromCharCode(...new Uint8Array(signature))).replaceAll('+', '-').replaceAll('/', '_').slice(0, 43);
}

export async function ingress(request, env, forward, frame) {
  const { method, headers, url } = request;
  const path = new URL(url).pathname;
  const normal = env.GATEWAY_ORIGIN !== undefined;
  const app = normal ? env.APP_ORIGIN : env.TEST_ORIGIN;
  const gateway = normal ? env.GATEWAY_ORIGIN : env.TEST_GATEWAY;
  if (!(env.STAGE === 'TEST' || normal && env.STAGE === 'BETA') ||
      !origin(app) || !origin(gateway) || gateway === app || url !== gateway + path ||
      !env.TURNSTILE_SECRET || !env.SITE_KEY || !/^[a-zA-Z0-9_-]+$/.test(env.SITE_KEY) ||
      headers.has('X-Operator') || headers.has('Content-Encoding')) return denied();
  let clientId;
  if (normal) {
    if (headers.has('Authorization') || headers.has('CF-Worker') || env.TEST_GATEWAY) return denied();
    const address = headers.get('CF-Connecting-IP');
    try {
      clientId = await clientIdentity(address, env.CLIENT_KEY);
      if (env.STAGE === 'TEST' && clientId !== env.TEST_CLIENT) {
        // The optional IPv4 credential only gates TEST. Never substitute it for the writer identity.
        const extra = typeof env.TEST_IPV4 === 'string' &&
          /^([a-f0-9]{64}):([a-zA-Z0-9_-]{43})$/.exec(env.TEST_IPV4);
        if (!extra || address.includes(':') || typeof env.TEST_CLIENT !== 'string' ||
            !/^[a-zA-Z0-9_-]{43}$/.test(env.TEST_CLIENT) ||
            await clientIdentity(address, extra[1]) !== extra[2]) return denied();
      }
    } catch { return denied(); }
  } else if (!env.TESTER_DIGEST || env.TESTER_DIGEST === env.OPERATOR_DIGEST) return denied();
  if (method === 'GET' && path === '/challenge') return frame(env);
  const expected = path === '/v1/capabilities' ? 'GET' :
    ['/v1/authorize', '/v1/verify'].includes(path) ? 'POST' : null;
  if (!expected || headers.get('Origin') !== app) return denied();
  const cors = { 'Access-Control-Allow-Origin': app, 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (method === 'OPTIONS') {
    const names = headers.get('Access-Control-Request-Headers')?.toLowerCase().split(/,\s*/);
    if (headers.get('Access-Control-Request-Method') !== expected || !names?.includes(normal ? 'content-type' : 'authorization') ||
        names.some(name => (normal || name !== 'authorization') && !(expected === 'POST' && name === 'content-type')))
      return denied();
    return new Response(null, { status: 204, headers: { ...cors,
      'Access-Control-Allow-Methods': expected, 'Access-Control-Allow-Headers': names.join(', ') } });
  }
  const key = /^Bearer ([a-f0-9]{64})$/.exec(headers.get('Authorization'))?.[1];
  if (method !== expected || (!normal && (!key || await digest(key) !== env.TESTER_DIGEST)) ||
      (method === 'GET' ? request.body : headers.get('Content-Type') !== 'application/json')) return denied();
  const body = await readBody(request, path === '/v1/authorize' ? 8192 : 4096);
  const envelope = { method, path, body };
  const live = deployment(env);
  if (!permitted(envelope, normal, live?.highGrade, live?.superworld, live?.dale)) return denied();
  const result = await forward(envelope, clientId);
  return new Response(result.body, { status: result.status, headers: { ...cors, 'Content-Type': 'application/json' } });
}
