import { searches } from '../../gateway/reeces-cases.mjs';

// D54. Only an already-open TEST window. No deployment, control commands or direct dealer access.
export function disposition(data) {
  if (!data || data.sends !== 1) return 'incomplete';
  if ([401, 403, 407, 429].includes(data.status)) return 'access-restriction';
  if (Number.isInteger(data.status) && data.status >= 500 && data.status <= 599) return 'external-availability';
  if (data.status !== 200 || data.outcome === 'unverified' || data.outcome === 'partial') return 'incomplete';
  if (data.outcome === 'potential-positive') return 'fidelity-incomplete';
  if (data.coverageComplete !== true || data.countComplete !== true || !Number.isSafeInteger(data.count))
    return 'contract-defect';
  if (data.outcome === 'confirmed-zero' && data.reason === 'explicit-empty' && data.count === 0 ||
      data.outcome === 'exact-positive' && data.reason === 'match' && data.count > 0) return 'pass';
  return 'contract-defect';
}

function checkBudget(budget) {
  if (typeof budget !== 'string' || !/^[1-9]$/.test(budget) || Number(budget) > searches.length)
    throw Error('invalid-budget');
}

export async function liveCases(budget, invoke, report) {
  checkBudget(budget);
  for (let i = 0; i < Number(budget); i++) {
    report(i, 'reserved');
    let result, sends;
    try {
      const response = await invoke('case' + i);
      if (response.status === 200) {
        const { data } = await response.json();
        if ([0, 1].includes(data?.sends)) sends = data.sends;
        result = disposition(data);
      } else result = 'gateway-unavailable';
    } catch { result = 'transport-unknown'; }
    report(i, result, sends);
    if (result !== 'pass') throw Error('qualification-incomplete');
  }
}

if (import.meta.main) {
  const { TEST_OPERATOR, SEARCH_BUDGET, GITHUB_REF, GITHUB_EVENT_NAME, CLOUDFLARE_API_TOKEN } = process.env;
  let proxy;
  try {
    checkBudget(SEARCH_BUDGET);
    if (GITHUB_REF !== 'refs/heads/main' || GITHUB_EVENT_NAME !== 'workflow_dispatch' ||
        !CLOUDFLARE_API_TOKEN || !process.env.CLOUDFLARE_ACCOUNT_ID || !/^[a-f0-9]{64}$/.test(TEST_OPERATOR)) throw Error('closed');
    const { getPlatformProxy } = await import('wrangler');
    proxy = await getPlatformProxy({ configPath: 'tests/d48/live.jsonc', persist: false, remoteBindings: true });
    await liveCases(SEARCH_BUDGET, name => proxy.env.TARGET.fetch('https://test.invalid/' + name, {
      method: 'POST', redirect: 'manual', headers: { 'X-Operator': TEST_OPERATOR },
      signal: AbortSignal.timeout(30000),
    }), (index, status, sends) => console.log('Reece’s', index + 1, status, 'sends', sends ?? 'unknown'));
  } catch {
    console.error('Restricted TEST qualification incomplete.');
    process.exitCode = 1;
  } finally { await proxy?.dispose(); }
}
