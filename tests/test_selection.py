"""Check development selection against actual registrations without running their test bodies."""
import argparse
from contextlib import redirect_stderr
from io import BytesIO, TextIOWrapper
import json
import subprocess
import sys

from run_regression import DEALERS, ROOT, execute, jobs, scope


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--node', default='node')
    args = parser.parse_args()
    if not __debug__:
        parser.error('Enable Python assertions')
    data = json.loads(subprocess.check_output(
        [args.node, 'tests/suite.mjs', '--development-inventory'], cwd=ROOT))
    # #087B-3T. Both inventory forms register only, even for Node-capable cases.
    listed = json.loads(subprocess.check_output([args.node, 'tests/suite.mjs', '--list-tests'], cwd=ROOT))
    cases = data['cases']
    assert listed == list(cases) and data['executed'] == 0
    # #094-C3a. Failure IDs follow the unfiltered browser order, excluding Node-only cases.
    numbered = subprocess.check_output([args.node, 'tests/suite.mjs', '--list-browser-tests'],
                                       cwd=ROOT, text=True).splitlines()
    node_only = {'Generated directory freshness and deterministic generation',
                 'Runtime generator rejects invalid source and planning evidence'}
    browser_order = [name for name in listed if name not in node_only]
    assert len(browser_order) == 370
    assert numbered == [f'{number} {name}' for number, name in enumerate(browser_order, 1)]
    selections = data['selections']
    browser = {name for name, item in cases.items() if item['browserOnly']}
    sentinels = {name for name, item in cases.items() if item['group'] == 'sentinel'}
    # #087C-FE-1-R1. Keep the original inventory and pin both added viewport cases.
    verification = {name for name, item in cases.items() if item['group'] == 'verification'}
    assert verification == {f'087C-FE-1 immediate native links and verification at {width}px'
                            for width in (390, 1024)}
    assert verification <= browser
    assert 'High Grade outward prices preserve requested decimals and exact native bounds' in cases
    # #094-C2. Both mounts and dealer feedback include the narrow disclosure check.
    compact = 'Compact link limits and full dealer details at 320px'
    assert compact in browser and cases[compact]['group'] == 'shared'
    assert len(cases) == 372 and len(browser) == 27 and len(sentinels) == 4
    assert set(selections['ui']) == browser | sentinels
    assert len(selections['smoke']) == 1 and selections['smoke'][0].startswith('Desktop search controls')
    assert {name.split()[0] for name in selections['startup']} == {'CF-006', 'Runtime'}
    assert any(name.startswith('Logger has no network') for name in sentinels)

    def plan(targets):
        rows = list(jobs(targets, args.node, 'chrome'))
        assert len(rows) == len(dict(rows))
        return dict(rows)

    common = {name for name, item in cases.items() if item['group'] in ('shared', 'smoke', 'startup')}
    union = set()
    for dealer in DEALERS:
        targets = scope([f'js/{dealer}.mjs'])
        assert targets == {dealer}
        command = plan(targets)['browser']
        groups = [command[i + 1] for i, flag in enumerate(command) if flag == '--development']
        primary = 'original' if dealer in {'reeces', 'dale-roberts'} else dealer
        assert groups == ([primary, 'verification'] if dealer == 'reeces' else [primary]), dealer
        selected = set().union(*(selections[group] for group in groups))
        specific = {name for name, item in cases.items() if item['group'] == primary}
        expected = common | sentinels | specific
        if dealer == 'reeces':
            expected |= verification
        assert specific and selected == expected, dealer
        union.update(selected)
    assert union == set(selections['ui']), set(selections['ui']) ^ union
    assert {'smoke', 'startup', 'ui'} <= selections.keys()
    for target in ('startup', 'ui'):
        assert plan({target})['browser'][-2:] == ['--development', target]
    assert plan({'reeces', 'dale-roberts'})['browser'].count('original') == 1
    assert plan({'reeces', 'dale-roberts'})['browser'] == plan({'reeces'})['browser']
    assert plan({'reeces', 'ui'})['browser'] == plan({'ui'})['browser']
    assert scope(['js/view.mjs', 'README.md']) == {'ui', 'activity', 'docs'}
    assert scope(['styles.css']) == {'activity', 'ui'}
    assert scope(['js/activity/export.mjs']) == {'activity'}
    for paths in [[], ['unknown'], ['js/criteria.mjs'], ['tests/suite.mjs'],
                  ['docs/TESTING.md'], ['docs/research/report.md'], ['docs/research/options.json'], ['js/hipcomic.mjs', 'js/logger.mjs']]:
        assert scope(paths) == {'full'}, paths
    # #087C-FE-1-R2. Both Activity fixtures exercise the real search and result cards.
    for path in ('js/app.mjs', 'js/view.mjs', 'index.html', 'styles.css'):
        assert {'browser', 'capture', 'workspace'} <= plan(scope([path])).keys(), path
    # Shared FE-1 inputs retain full browser and gateway coverage.
    for path in ('js/browser-gateway.mjs', 'js/reeces-scope.mjs', 'js/test-gateway.mjs', 'gateway/browser.mjs', 'gateway/http.mjs',
                 'gateway/cloudflare/browser.mjs', 'js/verification.mjs', 'js/verification-wire.mjs', 'js/verification-results.mjs',
                 'gateway/contracts.mjs', 'gateway/results.mjs', 'gateway/scope.mjs',
                 'gateway/configuration.mjs', 'tests/verification-fixture.mjs'):
        assert scope([path]) == {'full'}, path
    # #087B-3T. Pin the isolated commands and their union against comprehensive coverage.
    full = plan({'full'})
    for path in ('AGENTS.md', 'tests/AGENTS.md', 'docs/AGENTS.md', 'js/AGENTS.md',
                 'js/activity/AGENTS.md', 'gateway/AGENTS.md', 'data/AGENTS.md', 'docs/CONTEXT.md'):
        assert scope([path]) == {'docs'}
        assert scope([path, 'tests/run_regression.py']) == {'full'}
        assert scope([path, 'js/view.mjs']) == {'docs', 'ui', 'activity'}
    for path in ('gateway/other.md', 'tests/AGENTS.md.py', 'data/dealers.json', 'docs/tool.py'):
        assert scope([path]) == {'full'}
    for target, filename in [('gateway-core', 'gateway'), ('authorization', 'authorization'), ('grants', 'grants')]:
        assert plan({target}) == {'gateway': [args.node, '--test', f'tests/{filename}.test.mjs']}
    components = {'gateway-integration': ['gateway'], 'selection': ['selection'], 'automation': ['automation'],
                  'repository': ['repository', 'whitespace'], 'metadata': ['repository', 'freshness', 'asset versions']}
    for target, names in components.items():
        assert plan({target}) == {name: full[name] for name in names}
    assert plan(set(components) | {'gateway-core', 'grants', 'authorization'}) == {
        name: full[name] for names in components.values() for name in names}
    assert plan({'grants', 'ui'}) == {**plan({'ui'}), **plan({'grants'})}
    assert plan({'grants', 'authorization'})['gateway'] == full['gateway'][:2] + full['gateway'][3:]
    assert set(full) == {'CLI + trace', 'repository', 'whitespace', 'selection', 'automation', 'gateway',
                         'freshness', 'asset versions', 'browser', 'crypto', 'batches', 'fragmentation',
                         'hpke', 'storage', 'capture', 'workspace'}
    assert dict(jobs({'full'}, args.node, 'chrome', ci=True)).keys() == full.keys()
    # #087B-3C-1 / T9. Lifecycle and gateway fixtures travel together in full and hosted plans.
    for hosted in (False, True):
        for path in ['gateway/admission.mjs', 'gateway/transactions.mjs', 'tests/authorization.test.mjs',
                     'gateway/grants.mjs', 'tests/grants.test.mjs']:
            selected = dict(jobs(scope([path]), args.node, 'chrome', ci=hosted))
            assert selected['gateway'] == [args.node, '--test', 'tests/gateway.test.mjs', 'tests/authorization.test.mjs',
                                           'tests/grants.test.mjs']
    assert '--development' not in full['browser'] and '--mount' not in full['browser']
    security = {'crypto', 'batches', 'fragmentation', 'hpke'}
    assert security <= plan({'security'}).keys()
    assert security | {'storage', 'workspace', 'capture'} <= plan({'activity'}).keys() <= full.keys()
    for target in ('full', 'startup', 'ui', 'activity', 'hipcomic'):
        assert plan({target})['asset versions'] == [args.node, 'tools/version-assets.mjs', '--check']
    assert set(plan({'smoke'})) == {'CLI + trace'}
    assert '--mount' in plan({'smoke-ui'})['browser']
    for option in ['--cdp-clock=real', '--pressure-workers=1', '--only-wtc']:
        result = subprocess.run([sys.executable, 'tests/run_browser.py', '--development', 'ui', option],
                                cwd=ROOT, capture_output=True)
        assert result.returncode == 2 and b'Development selection' in result.stderr

    # A failed job must never become a successful summary or trigger another job.
    error = TextIOWrapper(BytesIO())
    with redirect_stderr(error):
        status = execute([('synthetic', [sys.executable, '-c', 'print("first failure");raise SystemExit(17)']),
                          ('unexpected', [])])
    assert status == 17 and b'first failure' in error.buffer.getvalue()
    print(f'{len(cases)} registered, 0 suite bodies executed.')
    print('Passed selection coverage, dependency mapping, qualification isolation and failure propagation.')


if __name__ == '__main__':
    main()
