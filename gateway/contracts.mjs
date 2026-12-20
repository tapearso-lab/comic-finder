import { normalizeCriteria } from '../js/criteria.mjs';
import { generateSearch, validateDirectory } from '../js/planner-core.mjs';
import { validateRuntimeContract } from '../js/runtime-directory.mjs';

const utf8 = new TextEncoder();
export const bytes = text => utf8.encode(text).length;
export const identifier = value => typeof value === 'string' && /^[a-zA-Z0-9._-]{1,64}$/.test(value);
export const fields = Object.freeze(Object.keys(normalizeCriteria({}).criteria));
export const exact = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
  Object.getPrototypeOf(obj) === Object.prototype && Reflect.ownKeys(obj).length === keys.length &&
  keys.every(key => {
    const field = Object.getOwnPropertyDescriptor(obj, key);
    return field?.enumerable && Object.hasOwn(field, 'value');
  });
const token = (value, max) => typeof value === 'string' && value.length <= max && /^[!-~]+$/.test(value);

async function hash(data) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', data));
}

export async function digest(text) {
  return Array.from(await hash(utf8.encode(text)), n => n.toString(16).padStart(2, '0')).join('');
}

// Package a revision with its own immutable inputs. Never select a planner by proximity.
export async function loadPlanner(revision, data, pin) {
  const copy = new Uint8Array(data);
  if (!identifier(revision) || 'sha256-' + btoa(String.fromCharCode(...await hash(copy))) !== pin)
    throw new Error('invalid-release');
  const directory = validateDirectory(validateRuntimeContract(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(copy))));
  return { revision, plan: criteria => generateSearch(criteria, directory) };
}

export function canonical(input) {
  if (!exact(input, fields) || bytes(JSON.stringify(input)) > 2048 ||
      typeof input.includeForeign !== 'boolean' || !Array.isArray(input.companies) ||
      input.companies.length > 5 || !input.companies.every(v => typeof v === 'string')) return;
  for (const key of fields) {
    if (key === 'companies' || key === 'includeForeign') continue;
    const value = input[key];
    if (value === null && ['gradeMin', 'gradeMax', 'priceMin', 'priceMax'].includes(key)) continue;
    if (typeof value !== 'string' || !value.isWellFormed() || bytes(value) > (key === 'title' ? 512 : 64)) return;
  }
  const { criteria } = normalizeCriteria(input);
  if (!criteria || !fields.every(key => JSON.stringify(criteria[key]) === JSON.stringify(input[key]))) return;
  if (criteria.title || criteria.issue || criteria.certification !== 'any' || criteria.gradeMode !== 'any' ||
      criteria.priceMin !== null || criteria.priceMax !== null || !criteria.includeForeign) return criteria;
}

export const maxDealers = 12;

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

export const handleToken = value => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
