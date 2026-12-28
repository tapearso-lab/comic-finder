// #087C-FE-1. In-memory responses only, never follow a native link.
import { identity } from '../js/verification-wire.mjs';
import { normalizeResult } from '../js/verification-results.mjs';

export function fixtureGateway(dealer, outcome, count = 87, countComplete = false) {
  const reply = value => ({ status: 200, body: JSON.stringify(value) });
  return {
    plannerRevision: 'fixture',
    challenge: () => 'fixture',
    async send({ path, body }) {
      if (path === '/v1/capabilities') return reply({ release: 'fixture', apiVersion: 1,
        plannerRevisions: ['fixture'], suspended: false, start: 'S'.repeat(43), dealers: [[dealer.dealerId, 1, 1]] });
      if (path === '/v1/authorize') return reply({ grant: 'G'.repeat(43), remainingMs: 30000, scope: ['h'] });
      if (outcome === 'unverified') return { status: 503, body: '' };
      const { binding } = await identity(JSON.parse(body), dealer.dealerId, 0, dealer.links[0], 'html');
      const positive = outcome.endsWith('positive');
      const fidelity = outcome === 'potential-positive' ? 'broadened' : outcome === 'partial' ? 'partial' : 'exact';
      return reply({ binding, ...normalizeResult('html', { fidelity, countComplete, omitted: [],
        evidence: positive ? 'positive' : 'empty', count: positive ? count : 0 }) });
    },
  };
}
