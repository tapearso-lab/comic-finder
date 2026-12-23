import { generateSearch, validateDirectory } from '../js/planner-core.mjs';
import { validateRuntimeContract } from '../js/runtime-directory.mjs';
import { bytes, canonical, exact, fields, handleToken, hash, identifier, maxDealers, token } from '../js/verification-wire.mjs';
export { bytes, canonical, digest, exact, fields, handleToken, identifier, maxDealers } from '../js/verification-wire.mjs';

// Package a revision with its own immutable inputs. Never select a planner by proximity.
export async function loadPlanner(revision, data, pin) {
  const copy = new Uint8Array(data);
  if (!identifier(revision) || 'sha256-' + btoa(String.fromCharCode(...await hash(copy))) !== pin)
    throw new Error('invalid-release');
  const directory = validateDirectory(validateRuntimeContract(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(copy))));
  return { revision, plan: criteria => generateSearch(criteria, directory) };
}

export function dealerCeiling(value = maxDealers) {
  if (!Number.isInteger(value) || value < 1 || value > maxDealers) throw new Error('dealer-limit');
  return value;
}

export function parseRequest(request, dealerLimit) {
  if (!exact(request, ['method', 'path', 'body'])) return;
  const { method, path, body } = request;
  if (method === 'GET' && body === '' && ['/health', '/v1/capabilities'].includes(path)) return { path };
  const issue = path === '/v1/authorize';
  if (method !== 'POST' || (!issue && path !== '/v1/verify') || typeof body !== 'string' ||
      body.length > 8192 || bytes(body) > (issue ? 8192 : 4096) || !body.isWellFormed()) return;
  let value;
  try {
    value = JSON.parse(body);
  } catch { return; }
  const keys = issue ? ['challenge', 'dealerIds', 'start'] : ['grant', 'dealerId', 'linkIndex', 'linkDigest'];
  if (!exact(value, ['apiVersion', 'plannerRevision', 'criteria', ...keys]) ||
      value.apiVersion !== 1 || !identifier(value.plannerRevision)) return;
  const criteria = canonical(value.criteria);
  // Only the envelope and criteria contain objects. Count member names before duplicate collapse.
  const members = body.match(/"(?:[^"\\]|\\.)*"\s*:?/g)?.filter(s => s.endsWith(':'));
  if (!criteria || members?.length !== fields.length + keys.length + 3) return;
  if (issue) {
    const ids = value.dealerIds;
    if (!handleToken(value.start) || !token(value.challenge, 2048) || !Array.isArray(ids) || ids.length < 1 || ids.length > dealerCeiling(dealerLimit) ||
        !ids.every(identifier) || new Set(ids).size !== ids.length) return;
  } else if (!validGrant(value.grant) || !identifier(value.dealerId) ||
      !Number.isSafeInteger(value.linkIndex) || value.linkIndex < 0 || value.linkIndex >= 64 ||
      typeof value.linkDigest !== 'string' || !/^[a-f0-9]{64}$/.test(value.linkDigest)) return;
  return { path, ...value, criteria };
}

export const validGrant = value => token(value, 1024);
