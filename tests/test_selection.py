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
    cases = data['cases']
    selections = data['selections']
    browser = {name for name, item in cases.items() if item['browserOnly']}
    sentinels = {name for name, item in cases.items() if item['group'] == 'sentinel'}
    assert len(cases) == 368 and len(browser) == 24 and len(sentinels) == 4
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
        group = command[command.index('--development') + 1]
        selected = set(selections[group])
        specific = {name for name, item in cases.items() if item['group'] == group}
        assert specific and selected == common | sentinels | specific, dealer
        union.update(selected)
    assert union == set(selections['ui'])
    assert {'smoke', 'startup', 'ui'} <= selections.keys()
    for target in ('startup', 'ui'):
        assert plan({target})['browser'][-2:] == ['--development', target]
    assert plan({'reeces', 'dale-roberts'})['browser'].count('original') == 1
    assert scope(['js/view.mjs', 'README.md']) == {'ui', 'docs'}
    assert scope(['styles.css']) == {'activity', 'ui'}
    assert scope(['js/activity/export.mjs']) == {'activity'}
    for paths in [[], ['unknown'], ['js/criteria.mjs'], ['tests/suite.mjs'],
                  ['docs/TESTING.md'], ['docs/research/report.md'], ['docs/research/options.json'], ['js/hipcomic.mjs', 'js/logger.mjs']]:
        assert scope(paths) == {'full'}, paths
    full = plan({'full'})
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
    print('Passed selection coverage, dependency mapping, qualification isolation and failure propagation.')


if __name__ == '__main__':
    main()
