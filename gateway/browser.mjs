import { digest, parseRequest } from './contracts.mjs';
import { readBody } from './http.mjs';
import { normalizeCriteria } from '../js/criteria.mjs';
import { searches } from './reeces-cases.mjs';

const denied = () => new Response(null, { status: 403 });
const origin = value => /^https:\/\/[a-z0-9.-]+$/.test(value) && new URL(value).origin === value;
export const criteria = normalizeCriteria(searches[0]).criteria;

export function permitted(envelope) {
  const data = parseRequest(envelope);
  if (!data) return false;
  if (data.path === '/v1/capabilities') return true;
  return data.plannerRevision === 'http-1b' && JSON.stringify(data.criteria) === JSON.stringify(criteria) &&
    (data.dealerIds ? data.dealerIds.length === 1 && data.dealerIds[0] === 'reeces-rare-comics' :
      data.dealerId === 'reeces-rare-comics' && data.linkIndex === 0);
}

export async function ingress(request, env, forward, frame) {
  const { method, headers, url } = request;
  const path = new URL(url).pathname;
  if (env.STAGE !== 'TEST' || !origin(env.TEST_ORIGIN) || !origin(env.TEST_GATEWAY) ||
      env.TEST_GATEWAY === env.TEST_ORIGIN || url !== env.TEST_GATEWAY + path ||
      !env.TURNSTILE_SECRET || !env.SITE_KEY || !/^[a-zA-Z0-9_-]+$/.test(env.SITE_KEY) ||
      !env.TESTER_DIGEST || env.TESTER_DIGEST === env.OPERATOR_DIGEST ||
      headers.has('X-Operator') || headers.has('Content-Encoding')) return denied();
  if (method === 'GET' && path === '/challenge') return frame(env);
  const expected = path === '/v1/capabilities' ? 'GET' :
    ['/v1/authorize', '/v1/verify'].includes(path) ? 'POST' : null;
  if (!expected || headers.get('Origin') !== env.TEST_ORIGIN) return denied();
  const cors = { 'Access-Control-Allow-Origin': env.TEST_ORIGIN, 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (method === 'OPTIONS') {
    const names = headers.get('Access-Control-Request-Headers')?.toLowerCase().split(/,\s*/);
    if (headers.get('Access-Control-Request-Method') !== expected || !names?.includes('authorization') ||
        names.some(name => name !== 'authorization' && !(expected === 'POST' && name === 'content-type')))
      return denied();
    return new Response(null, { status: 204, headers: { ...cors,
      'Access-Control-Allow-Methods': expected, 'Access-Control-Allow-Headers': names.join(', ') } });
  }
  const key = /^Bearer ([a-f0-9]{64})$/.exec(headers.get('Authorization'))?.[1];
  if (method !== expected || !key || await digest(key) !== env.TESTER_DIGEST ||
      (method === 'GET' ? request.body : headers.get('Content-Type') !== 'application/json')) return denied();
  const body = await readBody(request, path === '/v1/authorize' ? 8192 : 4096);
  const envelope = { method, path, body };
  if (!permitted(envelope)) return denied();
  const result = await forward(envelope);
  return new Response(result.body, { status: result.status, headers: { ...cors, 'Content-Type': 'application/json' } });
}
