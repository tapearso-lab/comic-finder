import { normalizeCriteria } from '../js/criteria.mjs';
import { searches, rawSearches } from './reeces-cases.mjs';
import { qualificationGateway } from './reeces.mjs';
import { digest } from './contracts.mjs';
import { decodeScope } from './scope.mjs';
import { validVerification } from './results.mjs';

// Only a case index enters the private harness. Never export dealer or authorization payloads.
export async function exercise(index, ports, challenge, race = false) {
  const input = [...searches, ...rawSearches][index];
  if (!Number.isInteger(index) || !input) throw Error('case');
  const criteria = normalizeCriteria(input).criteria;
  const handle = qualificationGateway({ ...ports, criteria });
  return exerciseLink(ports.planner, criteria, 'reeces-rare-comics', handle, challenge, race);
}

// Reuse the same private grant, redemption and response checks for fixed cases.
export async function exerciseLink(planner, criteria, dealerId, handle, challenge, race = false) {
  const { dealers } = planner.plan(criteria);
  const [link] = dealers.find(d => d.dealerId === dealerId).links;
  const base = { apiVersion: 1, plannerRevision: planner.revision, criteria };
  const post = (path, fields) => handle({ method: 'POST', path, body: JSON.stringify(fields) });
  const caps = JSON.parse((await handle({ method: 'GET', path: '/v1/capabilities', body: '' })).body);
  if (!caps.start) throw Error('start');
  const issue = { ...base, start: caps.start, challenge, dealerIds: [dealerId] };
  const issued = JSON.parse((await post('/v1/authorize', issue)).body);
  if (!issued.grant) throw Error('grant');
  const [[slot]] = await decodeScope(dealers, issue, issued, caps.dealers);
  const verify = () => post('/v1/verify', { ...base, grant: issued.grant, dealerId,
    linkIndex: 0, linkDigest });
  const linkDigest = await digest(link.url);
  const attempts = await Promise.all(race ? [verify(), verify()] : [verify()]);
  if (race && attempts.filter(r => r.status === 403).length !== 1) throw Error('replay');
  const response = attempts.find(r => r.status === 200);
  if (!response) throw Error('redemption');
  const result = JSON.parse(response.body);
  if (!validVerification(slot, result)) throw Error('binding');
  const { outcome, reason, count, countComplete, coverageComplete } = result;
  return { outcome, reason, count, countComplete, coverageComplete };
}
